import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

/**
 * Edge middleware — gates `/cabinet/*` and `/admin/*`.
 *
 * We only verify the JWT signature and role claim here. Full session checks
 * (DB lookup, token-hash comparison, revocation) happen in the layouts/
 * server components via `getCurrentSession`. The edge layer is intentionally
 * thin: no Prisma, no Node APIs.
 */

const COOKIE_NAME = process.env.AUTH_COOKIE_NAME ?? "prolog_session";
const AUTH_SECRET = process.env.AUTH_SECRET ?? "";
const secretKey = new TextEncoder().encode(AUTH_SECRET);

type Role = "USER" | "PLAYER" | "MANAGER" | "ADMIN";

const PROTECTED: { matcher: RegExp; roles: Role[] }[] = [
  { matcher: /^\/admin(\/|$)/, roles: ["ADMIN"] },
  { matcher: /^\/cabinet\/team(\/|$)/, roles: ["MANAGER", "ADMIN"] },
  { matcher: /^\/cabinet(\/|$)/, roles: ["PLAYER", "MANAGER", "ADMIN", "USER"] },
];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const gate = PROTECTED.find((g) => g.matcher.test(pathname));
  if (!gate) return NextResponse.next();

  const cookie = req.cookies.get(COOKIE_NAME)?.value;
  if (!cookie) return redirectToLogin(req);

  const parts = cookie.split(".");
  if (parts.length < 4) return redirectToLogin(req);
  const jwt = parts.slice(0, -1).join(".");

  try {
    const { payload } = await jwtVerify(jwt, secretKey, {
      issuer: "prolog.gg",
      audience: "prolog.gg",
    });
    const role = (payload as { role?: Role }).role;
    if (!role || !gate.roles.includes(role)) {
      return pathname.startsWith("/admin")
        ? NextResponse.rewrite(new URL("/403", req.url))
        : redirectToLogin(req);
    }
    return NextResponse.next();
  } catch {
    return redirectToLogin(req);
  }
}

function redirectToLogin(req: NextRequest) {
  const url = req.nextUrl.clone();
  const next = encodeURIComponent(req.nextUrl.pathname + req.nextUrl.search);
  url.pathname = "/login";
  url.search = `?next=${next}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/admin/:path*", "/cabinet/:path*"],
};
