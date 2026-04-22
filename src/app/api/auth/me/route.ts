import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentSession, requireUser } from "@/lib/session";
import { displayNameSchema, nicknameSchema } from "@/lib/validators";
import { fail, handleError, ok } from "@/lib/api";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) return ok({ user: null });
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      email: true,
      role: true,
      displayName: true,
      player: {
        select: { nickname: true, rating: true, game: true, city: true, bio: true },
      },
    },
  });
  return ok({ user });
}

const patchSchema = z.object({
  displayName: displayNameSchema,
  nickname: nicknameSchema,
  city: z.string().max(80).nullable().optional(),
  bio: z.string().max(1000).nullable().optional(),
});

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireUser();
    const body = await req.json();
    const data = patchSchema.parse(body);

    const takenBy = await prisma.player.findFirst({
      where: { nickname: data.nickname, userId: { not: session.userId } },
      select: { id: true },
    });
    if (takenBy) return fail(409, "Никнейм уже занят");

    await prisma.$transaction([
      prisma.user.update({
        where: { id: session.userId },
        data: { displayName: data.displayName },
      }),
      prisma.player.upsert({
        where: { userId: session.userId },
        update: {
          nickname: data.nickname,
          city: data.city ?? null,
          bio: data.bio ?? null,
        },
        create: {
          userId: session.userId,
          nickname: data.nickname,
          city: data.city ?? null,
          bio: data.bio ?? null,
        },
      }),
    ]);
    return ok({ ok: true });
  } catch (err) {
    return handleError(err);
  }
}
