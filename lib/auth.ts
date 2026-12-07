import { SignJWT, jwtVerify } from "jose";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export type StaffRole = "ADMIN" | "SUPER_ADMIN";
export const STAFF_ROLES: readonly StaffRole[] = ["ADMIN", "SUPER_ADMIN"];
export const COOKIE_NAME = "admin_token";

const DEV_FALLBACK_JWT_SECRET = "bromotour-dev-only-jwt-secret";

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim().length < 16) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("CRITICAL: JWT_SECRET environment variable must be configured in production.");
    }
    return new TextEncoder().encode(secret || DEV_FALLBACK_JWT_SECRET);
  }
  return new TextEncoder().encode(secret);
}

export interface AdminJwtPayload {
  id: string;
  email: string;
  name: string;
  role: StaffRole | string;
  [key: string]: unknown;
}

export function isStaffRole(role: unknown): role is StaffRole {
  return role === "ADMIN" || role === "SUPER_ADMIN";
}

/**
 * Sign a new JWT session for an authenticated staff member (ADMIN or SUPER_ADMIN)
 */
export async function signAdminToken(payload: AdminJwtPayload): Promise<string> {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

/**
 * Verify and decode a staff JWT token
 */
export async function verifyAdminToken(token: string): Promise<AdminJwtPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (!payload || !isStaffRole(payload.role) || typeof payload.id !== "string") {
      return null;
    }
    return payload as unknown as AdminJwtPayload;
  } catch {
    return null;
  }
}

/**
 * Get current staff session from incoming Request, NextRequest, or Next.js cookies()
 */
export async function getAdminSession(
  request?: Request | NextRequest
): Promise<AdminJwtPayload | null> {
  let token: string | undefined;

  if (request) {
    if ("cookies" in request && typeof (request as NextRequest).cookies?.get === "function") {
      token = (request as NextRequest).cookies.get(COOKIE_NAME)?.value;
    }

    if (!token && typeof request.headers?.get === "function") {
      const cookieHeader = request.headers.get("cookie");
      if (cookieHeader) {
        const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${COOKIE_NAME}=([^;]*)`));
        if (match) token = decodeURIComponent(match[1]);
      }
    }

    if (!token && typeof request.headers?.get === "function") {
      const authHeader = request.headers.get("authorization");
      if (authHeader && authHeader.startsWith("Bearer ")) {
        token = authHeader.substring(7);
      }
    }
  }

  if (!token) {
    try {
      const { cookies } = await import("next/headers");
      const cookieStore = await cookies();
      token = cookieStore.get(COOKIE_NAME)?.value;
    } catch {
      token = undefined;
    }
  }

  if (!token) return null;
  return await verifyAdminToken(token);
}

/**
 * Verify token AND confirm user is still active in the database with an allowed role.
 */
async function verifyActiveStaffFromDb(
  request?: Request | NextRequest
): Promise<AdminJwtPayload | null> {
  const session = await getAdminSession(request);
  if (!session) return null;

  try {
    const dbUser = await prisma.user.findUnique({
      where: { id: session.id },
      select: { id: true, email: true, name: true, role: true, isActive: true },
    });

    if (!dbUser || !dbUser.isActive || !isStaffRole(dbUser.role)) {
      return null;
    }

    return {
      id: dbUser.id,
      email: dbUser.email,
      name: dbUser.name,
      role: dbUser.role,
    };
  } catch {
    return null;
  }
}

/**
 * Route guard helper to enforce operational admin session (ADMIN or SUPER_ADMIN).
 */
export async function requireAdmin(
  request?: Request | NextRequest
): Promise<AdminJwtPayload | null> {
  return await verifyActiveStaffFromDb(request);
}

/**
 * Strict route guard helper for system-level operations (SUPER_ADMIN only).
 */
export async function requireSuperAdmin(
  request?: Request | NextRequest
): Promise<AdminJwtPayload | null> {
  const staff = await verifyActiveStaffFromDb(request);
  if (!staff || staff.role !== "SUPER_ADMIN") {
    return null;
  }
  return staff;
}
