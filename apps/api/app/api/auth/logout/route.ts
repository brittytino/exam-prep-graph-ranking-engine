import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/src/common/auth";

/**
 * POST /api/auth/logout
 * Clears the ranko_session cookie. Client should also call
 * supabase.auth.signOut() on the frontend to clear Supabase tokens.
 */
export async function POST() {
  const response = NextResponse.json({ ok: true, data: { message: "Logged out" } });
  clearSessionCookie(response);
  return response;
}
