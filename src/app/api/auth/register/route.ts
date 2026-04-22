import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { registerSchema } from "@/lib/validators";
import { hashPassword } from "@/lib/password";
import { createSession } from "@/lib/session";
import { clientIp, fail, handleError, ok, rateLimit } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const ip = clientIp(req) ?? "unknown";
    const rl = rateLimit(`register:${ip}`, 5, 60_000);
    if (!rl.ok) return fail(429, "Слишком много попыток. Попробуйте позже.");

    const body = await req.json();
    const data = registerSchema.parse(body);

    const [emailTaken, nickTaken] = await Promise.all([
      prisma.user.findUnique({ where: { email: data.email } }),
      prisma.player.findUnique({ where: { nickname: data.nickname } }),
    ]);
    if (emailTaken) return fail(409, "Этот email уже зарегистрирован");
    if (nickTaken) return fail(409, "Этот никнейм уже занят");

    const passwordHash = await hashPassword(data.password);

    const user = await prisma.user.create({
      data: {
        email: data.email,
        displayName: data.displayName,
        passwordHash,
        role: "PLAYER",
        player: {
          create: {
            nickname: data.nickname,
            game: "CS2",
          },
        },
      },
      select: { id: true, role: true, displayName: true },
    });

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: "user.register",
        entity: "User",
        entityId: user.id,
        ip,
      },
    });

    await createSession({
      userId: user.id,
      role: user.role,
      name: user.displayName,
      userAgent: req.headers.get("user-agent") ?? undefined,
      ip,
    });

    return ok({ ok: true }, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}
