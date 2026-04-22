import { NextRequest } from "next/server";
import { requireRole } from "@/lib/session";
import { applyMatchResult } from "@/lib/bracket";
import { matchUpdateSchema } from "@/lib/validators";
import { prisma } from "@/lib/db";
import { clientIp, fail, handleError, ok } from "@/lib/api";

export async function PATCH(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireRole("ADMIN", "MANAGER");
    const { id } = await ctx.params;
    const body = await req.json();
    const data = matchUpdateSchema.parse(body);

    if (data.status === "FINISHED") {
      try {
        await applyMatchResult(id, data.homeScore, data.awayScore);
      } catch (e) {
        return fail(400, (e as Error).message);
      }
    } else {
      await prisma.match.update({
        where: { id },
        data: {
          homeScore: data.homeScore,
          awayScore: data.awayScore,
          status: data.status,
          map: data.map ?? undefined,
        },
      });
    }

    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        action: "match.update",
        entity: "Match",
        entityId: id,
        meta: data,
        ip: clientIp(req),
      },
    });
    return ok({ ok: true });
  } catch (err) {
    return handleError(err);
  }
}
