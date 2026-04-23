import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { env } from "@/src/config/env";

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
  const token = request.cookies.get("ranko_session")?.value;
  if (!token) {
    return null;
  }

  try {
    return await verifySession(token);
  } catch {
    return null;
  }
}

export async function requireSession(request: NextRequest, allowedRoles?: UserRole[]) {
  const session = await getSessionFromRequest(request);
  if (!session) {
    throw new Error("Unauthorized");
  }

  if (allowedRoles && !allowedRoles.includes(session.role)) {
    throw new Error("Forbidden");
  }

  return session;
}

export function setSessionCookie(response: NextResponse, token: string) {
  const isProd = process.env.NODE_ENV === "production";
  response.cookies.set("ranko_session", token, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.delete("ranko_session");
}
