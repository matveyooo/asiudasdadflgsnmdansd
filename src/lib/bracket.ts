import { prisma } from "@/lib/db";
import type { Prisma } from "@prisma/client";

/**
 * Generate a single-elimination bracket for a tournament.
 *
 * - Pads the team count to the next power of two with null (BYE) slots.
 * - Uses the standard seed pairing so high seeds meet low seeds first.
 * - Creates round-1 matches with teams; later rounds are empty shells
 *   that get populated as winners advance.
 * - Connects every match to its `nextMatch` so winners can be propagated
 *   automatically when a result is entered.
 */
export async function generateSingleElimination(tournamentId: string) {
  const participants = await prisma.tournamentTeam.findMany({
    where: { tournamentId },
    orderBy: [{ seed: "asc" }, { registeredAt: "asc" }],
  });

  if (participants.length < 2) {
    throw new Error("Нужно как минимум 2 команды для генерации сетки");
  }

  const size = nextPowerOfTwo(participants.length);
  const rounds = Math.log2(size);

  // seed ordering: 1, 16, 8, 9, 4, 13, 5, 12, 2, 15, 7, 10, 3, 14, 6, 11 ...
  const seedOrder = computeSeedOrder(size);
  const teamsBySeed: (string | null)[] = seedOrder.map((seed) => {
    const p = seed <= participants.length ? participants[seed - 1] : undefined;
    return p?.teamId ?? null;
  });

  await prisma.$transaction(async (tx) => {
    await tx.match.deleteMany({ where: { tournamentId } });

    // Create empty shells for all rounds. round=1 is the first actual round.
    const matchIdsByRound: string[][] = Array.from({ length: rounds }, () => []);
    for (let r = rounds; r >= 1; r--) {
      const matchesInRound = 2 ** (r - 1);
      const roundIndex = rounds - r + 1;
      const ids: string[] = [];
      for (let p = 0; p < matchesInRound; p++) {
        const created = await tx.match.create({
          data: {
            tournamentId,
            round: roundIndex,
            position: p,
          },
        });
        ids.push(created.id);
      }
      matchIdsByRound[roundIndex - 1] = ids;
    }

    // Link every match to its next match (winners advance).
    for (let r = 1; r < rounds; r++) {
      const current = matchIdsByRound[r - 1] ?? [];
      const next = matchIdsByRound[r] ?? [];
      for (let i = 0; i < current.length; i++) {
        const matchId = current[i];
        const nextId = next[Math.floor(i / 2)];
        if (!matchId || !nextId) continue;
        await tx.match.update({
          where: { id: matchId },
          data: { nextMatchId: nextId },
        });
      }
    }

    // Populate round 1 with teams and auto-advance BYEs.
    const firstRound = matchIdsByRound[0] ?? [];
    for (let i = 0; i < firstRound.length; i++) {
      const matchId = firstRound[i];
      if (!matchId) continue;
      const home = teamsBySeed[i * 2] ?? null;
      const away = teamsBySeed[i * 2 + 1] ?? null;
      const data: Prisma.MatchUpdateInput = {
        homeTeam: home ? { connect: { id: home } } : { disconnect: true },
        awayTeam: away ? { connect: { id: away } } : { disconnect: true },
      };
      if (home && !away) {
        data.status = "WALKOVER";
        data.winnerTeamId = home;
        data.finishedAt = new Date();
      } else if (away && !home) {
        data.status = "WALKOVER";
        data.winnerTeamId = away;
        data.finishedAt = new Date();
      }
      await tx.match.update({ where: { id: matchId }, data });
    }

    // Propagate BYE winners into round 2 if applicable.
    await propagateWalkovers(tx, tournamentId);
  });
}

async function propagateWalkovers(
  tx: Prisma.TransactionClient,
  tournamentId: string,
) {
  const bye = await tx.match.findMany({
    where: { tournamentId, status: "WALKOVER", winnerTeamId: { not: null } },
  });
  for (const m of bye) {
    if (!m.nextMatchId || !m.winnerTeamId) continue;
    const next = await tx.match.findUnique({ where: { id: m.nextMatchId } });
    if (!next) continue;
    const slot = m.position % 2 === 0 ? "homeTeamId" : "awayTeamId";
    await tx.match.update({
      where: { id: next.id },
      data: { [slot]: m.winnerTeamId },
    });
  }
}

/**
 * Apply a finished match result, advance the winner and update team stats.
 */
export async function applyMatchResult(
  matchId: string,
  homeScore: number,
  awayScore: number,
) {
  if (homeScore === awayScore) {
    throw new Error("Ничья невозможна в single elimination");
  }
  return prisma.$transaction(async (tx) => {
    const match = await tx.match.findUnique({ where: { id: matchId } });
    if (!match) throw new Error("Матч не найден");
    if (!match.homeTeamId || !match.awayTeamId) {
      throw new Error("Матч не укомплектован командами");
    }

    const winnerId = homeScore > awayScore ? match.homeTeamId : match.awayTeamId;
    const loserId = winnerId === match.homeTeamId ? match.awayTeamId : match.homeTeamId;

    await tx.match.update({
      where: { id: matchId },
      data: {
        homeScore,
        awayScore,
        status: "FINISHED",
        winnerTeamId: winnerId,
        finishedAt: new Date(),
      },
    });

    if (match.nextMatchId) {
      const slot = match.position % 2 === 0 ? "homeTeamId" : "awayTeamId";
      await tx.match.update({
        where: { id: match.nextMatchId },
        data: { [slot]: winnerId },
      });
    }

    await tx.team.update({
      where: { id: winnerId },
      data: { wins: { increment: 1 }, rating: { increment: 15 } },
    });
    await tx.team.update({
      where: { id: loserId },
      data: { losses: { increment: 1 }, rating: { decrement: 10 } },
    });
  });
}

function nextPowerOfTwo(n: number): number {
  return 2 ** Math.ceil(Math.log2(Math.max(2, n)));
}

/**
 * Produce the canonical seeding order (1 vs N, 2 vs N-1 folded) so that
 * high seeds only meet in later rounds. Size must be a power of two.
 */
function computeSeedOrder(size: number): number[] {
  let order = [1, 2];
  while (order.length < size) {
    const doubled = order.length * 2 + 1;
    const next: number[] = [];
    for (const seed of order) {
      next.push(seed, doubled - seed);
    }
    order = next;
  }
  return order;
}
