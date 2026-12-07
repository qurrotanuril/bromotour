import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const DEV_FALLBACK_JWT_SECRET = "bromotour-dev-only-jwt-secret";
const COOKIE_NAME = "admin_token";

const SUPER_ADMIN_PATHS = ["/admin/users", "/admin/system"];

function getProxyJwtSecret(): Uint8Array | null {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim().length < 16) {
    if (process.env.NODE_ENV === "production") {
      return null;
    }
    return new TextEncoder().encode(secret || DEV_FALLBACK_JWT_SECRET);
  }
  return new TextEncoder().encode(secret);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Only protect /admin routes
  if (!pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  const token = request.cookies.get(COOKIE_NAME)?.value;
  const secret = getProxyJwtSecret();

  let staffRole: "ADMIN" | "SUPER_ADMIN" | null = null;
  if (token && secret) {
    try {
      const { payload } = await jwtVerify(token, secret);
      if (payload && (payload.role === "ADMIN" || payload.role === "SUPER_ADMIN")) {
        staffRole = payload.role;
      }
    } catch {
      staffRole = null;
    }
  }

  // 1. If user is trying to view the login page
  if (pathname === "/admin/login") {
    if (staffRole) {
      const dashboardUrl = new URL("/admin/dashboard", request.url);
      return NextResponse.redirect(dashboardUrl);
    }
    return NextResponse.next();
  }

  // 2. For all other /admin routes, enforce valid staff token
  if (!staffRole) {
    const loginUrl = new URL("/admin/login", request.url);
    if (pathname !== "/admin") {
      loginUrl.searchParams.set("from", pathname);
    }
    return NextResponse.redirect(loginUrl);
  }

  // 3. Enforce SUPER_ADMIN-only routes
  const requiresSuperAdmin = SUPER_ADMIN_PATHS.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );
  if (requiresSuperAdmin && staffRole !== "SUPER_ADMIN") {
    const dashboardUrl = new URL("/admin/dashboard", request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
