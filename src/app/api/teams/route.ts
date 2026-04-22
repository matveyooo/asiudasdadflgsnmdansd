import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { ok, handleError, fail, clientIp } from "@/lib/api";
import { requireUser } from "@/lib/session";
import { teamCreateSchema } from "@/lib/validators";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q");
    const teams = await prisma.team.findMany({
      where: q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { tag: { contains: q, mode: "insensitive" } },
            ],
          }
        : undefined,
      orderBy: { rating: "desc" },
      include: { _count: { select: { members: true } } },
      take: 100,
    });
    return ok({ items: teams });
  } catch (err) {
    return handleError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireUser();
    const body = await req.json();
    const data = teamCreateSchema.parse(body);

    const [slugTaken, tagTaken] = await Promise.all([
      prisma.team.findUnique({ where: { slug: data.slug } }),
      prisma.team.findUnique({ where: { tag: data.tag } }),
    ]);
    if (slugTaken) return fail(409, "Такой slug уже занят");
    if (tagTaken) return fail(409, "Такой тег уже занят");

    const team = await prisma.team.create({
      data: {
        slug: data.slug,
        name: data.name,
        tag: data.tag,
        game: data.game,
        city: data.city,
        description: data.description,
        managerId: session.userId,
      },
    });

    // Promote the manager's account to MANAGER (idempotent; ADMIN stays ADMIN).
    // Uses updateMany so the non-unique role filter is allowed.
    await prisma.user.updateMany({
      where: { id: session.userId, role: { in: ["USER", "PLAYER"] } },
      data: { role: "MANAGER" },
    });

    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        action: "team.create",
        entity: "Team",
        entityId: team.id,
        ip: clientIp(req),
      },
    });

    return ok({ team }, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}
