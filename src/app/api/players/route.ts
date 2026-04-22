import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { ok, handleError } from "@/lib/api";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q");
    const players = await prisma.player.findMany({
      where: q ? { nickname: { contains: q, mode: "insensitive" } } : undefined,
      orderBy: { rating: "desc" },
      take: 100,
      include: { memberships: { where: { leftAt: null }, include: { team: true } } },
    });
    return ok({ items: players });
  } catch (err) {
    return handleError(err);
  }
}
