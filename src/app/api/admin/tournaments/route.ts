import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { clientIp, fail, handleError, ok } from "@/lib/api";
import { tournamentCreateSchema } from "@/lib/validators";

export async function POST(req: NextRequest) {
  try {
    const session = await requireRole("ADMIN");
    const body = await req.json();
    const data = tournamentCreateSchema.parse(body);

    const slugTaken = await prisma.tournament.findUnique({
      where: { slug: data.slug },
    });
    if (slugTaken) return fail(409, "Slug уже используется");

    const tournament = await prisma.tournament.create({
      data: {
        ...data,
        status: "DRAFT",
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        action: "tournament.create",
        entity: "Tournament",
        entityId: tournament.id,
        ip: clientIp(req),
      },
    });
    return ok({ tournament }, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}
