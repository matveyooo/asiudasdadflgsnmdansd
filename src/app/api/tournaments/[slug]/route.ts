import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { fail, handleError, ok } from "@/lib/api";

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await ctx.params;
    const tournament = await prisma.tournament.findUnique({
      where: { slug },
      include: {
        participants: { include: { team: true }, orderBy: { seed: "asc" } },
        matches: {
          orderBy: [{ round: "asc" }, { position: "asc" }],
          include: { homeTeam: true, awayTeam: true },
        },
      },
    });
    if (!tournament) return fail(404, "Not found");
    return ok({ tournament });
  } catch (err) {
    return handleError(err);
  }
}
