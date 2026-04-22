import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { clientIp, handleError, ok } from "@/lib/api";

const patchSchema = z.object({
  status: z
    .enum(["DRAFT", "ANNOUNCED", "REGISTRATION", "ONGOING", "FINISHED", "CANCELLED"])
    .optional(),
  name: z.string().min(3).max(120).optional(),
  description: z.string().max(8000).nullable().optional(),
  rules: z.string().max(16000).nullable().optional(),
});

export async function PATCH(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireRole("ADMIN");
    const { id } = await ctx.params;
    const body = await req.json();
    const data = patchSchema.parse(body);

    const t = await prisma.tournament.update({ where: { id }, data });

    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        action: "tournament.update",
        entity: "Tournament",
        entityId: t.id,
        meta: data,
        ip: clientIp(req),
      },
    });
    return ok({ tournament: t });
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireRole("ADMIN");
    const { id } = await ctx.params;
    await prisma.tournament.delete({ where: { id } });
    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        action: "tournament.delete",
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
