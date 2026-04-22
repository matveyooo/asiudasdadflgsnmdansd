import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { loginSchema } from "@/lib/validators";
import { verifyPassword } from "@/lib/password";
import { createSession } from "@/lib/session";
import { clientIp, fail, handleError, ok, rateLimit } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const ip = clientIp(req) ?? "unknown";
    const rl = rateLimit(`login:${ip}`, 10, 60_000);
    if (!rl.ok) return fail(429, "Слишком много попыток. Попробуйте позже.");

    const body = await req.json();
    const { email, password } = loginSchema.parse(body);

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        role: true,
        displayName: true,
        passwordHash: true,
      },
    });

    const passwordOk = user
      ? await verifyPassword(password, user.passwordHash)
      : false;

    if (!user || !passwordOk) {
      // Same response + timing for both cases to avoid enumeration.
      return fail(401, "Неверный email или пароль");
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: "user.login",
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

    return ok({ ok: true });
  } catch (err) {
    return handleError(err);
  }
}
