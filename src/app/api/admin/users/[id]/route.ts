import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { clientIp, fail, handleError, ok } from "@/lib/api";

const patchSchema = z.object({
  role: z.enum(["USER", "PLAYER", "MANAGER", "ADMIN"]).optional(),
  displayName: z.string().min(2).max(48).optional(),
});

export async function PATCH(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireRole("ADMIN");
    const { id } = await ctx.params;

    if (id === session.userId) {
      return fail(400, "Нельзя менять собственную роль через этот эндпоинт");
    }

    const body = await req.json();
    const data = patchSchema.parse(body);

    const user = await prisma.user.update({ where: { id }, data });

    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        action: "user.update",
        entity: "User",
        entityId: id,
        meta: data,
        ip: clientIp(req),
      },
    });
    return ok({ user });
  } catch (err) {
    return handleError(err);
  }
}
