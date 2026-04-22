import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { fail, handleError, ok } from "@/lib/api";

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await ctx.params;
    const team = await prisma.team.findUnique({
      where: { slug },
      include: {
        members: {
          where: { leftAt: null },
          include: { player: true },
        },
        participations: { include: { tournament: true } },
      },
    });
    if (!team) return fail(404, "Not found");
    return ok({ team });
  } catch (err) {
    return handleError(err);
  }
}
