import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { NextRequest, NextResponse } from "next/server";
import { env } from "@/src/config/env";
import { db } from "@/src/common/db";

export type UserRole = "student" | "creator" | "admin";

export interface SessionPayload extends JWTPayload {
  sub: string;
  email: string;
  role: UserRole;
}

const secret = new TextEncoder().encode(env.JWT_SECRET);

export async function signSession(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(env.JWT_EXPIRES_IN)
    .sign(secret);
}

export async function verifySession(token: string) {
  const verified = await jwtVerify<SessionPayload>(token, secret);
  return verified.payload;
}

export async function getSessionFromRequest(request: NextRequest) {
  let token = request.cookies.get("rk_session")?.value;

  if (!token) {
    const authHeader = request.headers.get("authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.slice(7);
    }
  }

  if (!token) return null;

  try {
    return await verifySession(token);
  } catch {
    return null;
  }
}

/**
 * Fetches the live profile from PostgreSQL for real-time role checks.
 * Prefer over the JWT role since the JWT can be stale.
 */
export async function getProfileFromSession(userId: string) {
  const [user] = await db`
    SELECT id, full_name, role, locale, profile_picture_url
    FROM users
    WHERE id = ${userId}
    LIMIT 1
  `;

  if (!user) return null;
  return user;
}

export async function requireSession(request: NextRequest, allowedRoles?: UserRole[]) {
  const session = await getSessionFromRequest(request);
  if (!session) throw new Error("Unauthorized");

  if (allowedRoles && allowedRoles.length > 0) {
    // Check live profile role — more reliable than JWT
    const profile = await getProfileFromSession(session.sub);
    const liveRole = (profile?.role ?? session.role) as UserRole;

    if (!allowedRoles.includes(liveRole)) {
      throw new Error("Forbidden");
    }
  }

  return session;
}

export function setSessionCookie(response: NextResponse, token: string) {
  // Enforce secure: false on localhost even in production mode to avoid cookie blocking
  const isLocalhost = env.APP_BASE_URL.includes("localhost") || env.WEB_BASE_URL.includes("localhost");
  const isProd = process.env.NODE_ENV === "production" && !isLocalhost;
  
  response.cookies.set("rk_session", token, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set("rk_session", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0, // Immediately expire
  });
}
