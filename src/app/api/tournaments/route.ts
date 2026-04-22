import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { ok, handleError } from "@/lib/api";
import type { Game, TournamentStatus } from "@prisma/client";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const game = searchParams.get("game");
    const limit = Math.min(Number(searchParams.get("limit") ?? 50), 100);

    const list = await prisma.tournament.findMany({
      where: {
        ...(status ? { status: status as TournamentStatus } : {}),
        ...(game ? { game: game as Game } : {}),
      },
      orderBy: [{ status: "asc" }, { startsAt: "asc" }],
      take: limit,
      include: { _count: { select: { participants: true } } },
    });

    return ok({ items: list });
  } catch (err) {
    return handleError(err);
  }
}
