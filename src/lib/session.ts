import { cookies } from "next/headers";
import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { randomBytes, createHash } from "crypto";
import type { Role } from "@prisma/client";
import { env } from "./env";
import { prisma } from "./db";

const SESSION_TTL_SECONDS = 60 * 60 * 24 * 14; // 14 days
const secretKey = new TextEncoder().encode(env.AUTH_SECRET);

export type SessionPayload = JWTPayload & {
  sub: string;        // User.id
  sid: string;        // Session.id
  role: Role;
  name: string;
};

export async function signSessionJwt(payload: SessionPayload): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt()
    .setIssuer("prolog.gg")
    .setAudience("prolog.gg")
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(secretKey);
}

export async function verifySessionJwt(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey, {
      issuer: "prolog.gg",
      audience: "prolog.gg",
    });
    return payload as SessionPayload;
  } catch {
    return null;
  }
}

function hashToken(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}

type CreateSessionArgs = {
  userId: string;
  role: Role;
  name: string;
  userAgent?: string;
  ip?: string;
};

export async function createSession({
  userId,
  role,
  name,
  userAgent,
  ip,
}: CreateSessionArgs): Promise<string> {
  const raw = randomBytes(32).toString("base64url");
  const tokenHash = hashToken(raw);
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);

  const record = await prisma.session.create({
    data: {
      userId,
      tokenHash,
      userAgent: userAgent?.slice(0, 512),
      ip: ip?.slice(0, 64),
      expiresAt,
    },
  });

  const jwt = await signSessionJwt({
    sub: userId,
    sid: record.id,
    role,
    name,
  });

  const cookieStore = await cookies();
  cookieStore.set(env.AUTH_COOKIE_NAME, `${jwt}.${raw}`, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
    ...(env.AUTH_COOKIE_DOMAIN ? { domain: env.AUTH_COOKIE_DOMAIN } : {}),
  });

  return record.id;
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const value = cookieStore.get(env.AUTH_COOKIE_NAME)?.value;
  if (value) {
    // Cookie format is "<jwt>.<raw>", where the JWT itself already has 2 dots.
    const parts = value.split(".");
    if (parts.length >= 4) {
      const jwt = parts.slice(0, -1).join(".");
      const payload = await verifySessionJwt(jwt);
      if (payload?.sid) {
        await prisma.session
          .update({
            where: { id: payload.sid },
            data: { revokedAt: new Date() },
          })
          .catch(() => undefined);
      }
    }
  }
  cookieStore.delete(env.AUTH_COOKIE_NAME);
}

/**
 * Resolves the current session by verifying JWT AND matching an opaque
 * token hash stored in the DB. This lets us revoke sessions server-side
 * (logout-all, device kick) even though the JWT is stateless.
 */
export async function getCurrentSession(): Promise<{
  userId: string;
  sessionId: string;
  role: Role;
  name: string;
} | null> {
  const cookieStore = await cookies();
  const value = cookieStore.get(env.AUTH_COOKIE_NAME)?.value;
  if (!value) return null;

  const dot = value.indexOf(".");
  if (dot < 0) return null;
  // JWT itself has two dots; keep the last segment as the opaque token.
  const parts = value.split(".");
  if (parts.length < 4) return null;
  const raw = parts[parts.length - 1]!;
  const jwt = parts.slice(0, -1).join(".");

  const payload = await verifySessionJwt(jwt);
  if (!payload?.sid || !payload.sub) return null;

  const tokenHash = hashToken(raw);
  const record = await prisma.session.findUnique({ where: { id: payload.sid } });
  if (!record || record.revokedAt || record.expiresAt < new Date()) return null;
  if (record.tokenHash !== tokenHash) return null;
  if (record.userId !== payload.sub) return null;

  return {
    userId: payload.sub,
    sessionId: payload.sid,
    role: payload.role,
    name: payload.name,
  };
}

export async function requireUser() {
  const session = await getCurrentSession();
  if (!session) throw new UnauthorizedError();
  return session;
}

export async function requireRole(...allowed: Role[]) {
  const session = await requireUser();
  if (!allowed.includes(session.role)) throw new ForbiddenError();
  return session;
}

export class UnauthorizedError extends Error {
  status = 401 as const;
  constructor() {
    super("Unauthorized");
  }
}

export class ForbiddenError extends Error {
  status = 403 as const;
  constructor() {
    super("Forbidden");
  }
}

export { SESSION_TTL_SECONDS };
