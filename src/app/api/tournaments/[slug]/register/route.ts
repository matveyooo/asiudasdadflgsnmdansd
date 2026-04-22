import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { clientIp, fail, handleError, ok } from "@/lib/api";

const bodySchema = z.object({ teamId: z.string().cuid() });

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ slug: string }> },
) {
  try {
    const session = await requireUser();
    const { slug } = await ctx.params;
    const { teamId } = bodySchema.parse(await req.json());

    const [tournament, team, existing] = await Promise.all([
      prisma.tournament.findUnique({
        where: { slug },
        include: { _count: { select: { participants: true } } },
      }),
      prisma.team.findUnique({ where: { id: teamId } }),
      prisma.tournamentTeam.findFirst({
        where: { team: { slug }, teamId },
      }),
    ]);

    if (!tournament) return fail(404, "Турнир не найден");
    if (!team) return fail(404, "Команда не найдена");
    if (team.managerId !== session.userId && session.role !== "ADMIN") {
      return fail(403, "Регистрировать команду может только её менеджер");
    }
    if (tournament.status !== "REGISTRATION") {
      return fail(400, "Регистрация на этот турнир сейчас закрыта");
    }
    if (tournament._count.participants >= tournament.maxTeams) {
      return fail(400, "Свободных мест нет");
    }
    if (tournament.game !== team.game) {
      return fail(400, "Дисциплина команды не совпадает с турниром");
    }
    if (existing) return fail(409, "Команда уже зарегистрирована");

    const participant = await prisma.tournamentTeam.create({
      data: {
        tournamentId: tournament.id,
        teamId,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        action: "tournament.register",
        entity: "TournamentTeam",
        entityId: participant.id,
        ip: clientIp(req),
      },
    });

    return ok({ participant }, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}
