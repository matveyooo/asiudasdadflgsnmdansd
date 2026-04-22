import { NextRequest } from "next/server";
import { requireRole } from "@/lib/session";
import { generateSingleElimination } from "@/lib/bracket";
import { prisma } from "@/lib/db";
import { clientIp, fail, handleError, ok } from "@/lib/api";

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireRole("ADMIN");
    const { id } = await ctx.params;

    const t = await prisma.tournament.findUnique({ where: { id } });
    if (!t) return fail(404, "Not found");
    if (t.format !== "SINGLE_ELIMINATION") {
      return fail(
        400,
        "Автогенерация сейчас поддержана только для Single Elimination",
      );
    }

    await generateSingleElimination(id);

    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        action: "tournament.bracket.generate",
        entity: "Tournament",
        entityId: id,
        ip: clientIp(req),
      },
    });
    return ok({ ok: true });
  } catch (err) {
    return handleError(err);
  }
}
