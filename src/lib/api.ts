import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { ForbiddenError, UnauthorizedError } from "./session";

export type ApiError = { error: string; code?: string; details?: unknown };

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export function fail(status: number, error: string, details?: unknown) {
  const body: ApiError = { error };
  if (details !== undefined) body.details = details;
  return NextResponse.json(body, { status });
}

/** Normalises thrown errors into a JSON response. */
export function handleError(err: unknown) {
  if (err instanceof ZodError) {
    return fail(422, "Validation failed", err.flatten());
  }
  if (err instanceof UnauthorizedError) return fail(401, "Unauthorized");
  if (err instanceof ForbiddenError) return fail(403, "Forbidden");
  if (process.env.NODE_ENV === "development") {
    console.error(err);
  }
  return fail(500, "Internal Server Error");
}

/** Tiny in-memory sliding-window rate limiter. Replace with Upstash in prod. */
const buckets = new Map<string, { count: number; resetAt: number }>();
export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true as const, remaining: limit - 1 };
  }
  if (b.count >= limit) {
    return { ok: false as const, retryAfter: Math.ceil((b.resetAt - now) / 1000) };
  }
  b.count++;
  return { ok: true as const, remaining: limit - b.count };
}

export function clientIp(req: Request): string | undefined {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0]?.trim();
  return req.headers.get("x-real-ip") ?? undefined;
}
