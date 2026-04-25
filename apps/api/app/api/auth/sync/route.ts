import { NextRequest, NextResponse } from "next/server";
import { fail } from "@/src/common/http";
import { setSessionCookie, signSession, type UserRole } from "@/src/common/auth";
import { syncSupabaseUser } from "@/src/modules/auth/service";
import { supabaseAdmin } from "@/src/common/supabase-admin";

/**
 * POST /api/auth/sync
 * Creates/refreshes Ranko session cookie from a valid Supabase access token.
 */
export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization") ?? "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";

    if (!token) {
      return fail("Missing bearer token", 401);
    }

    const { data, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !data.user) {
      return fail("Invalid Supabase token", 401);
    }

    const supaUser = data.user;
    const email = supaUser.email;
    if (!email) {
      return fail("Supabase user missing email", 401);
    }
    const isGoogle = supaUser.app_metadata?.provider === "google";
    const googleSub = isGoogle ? supaUser.user_metadata?.sub : undefined;
    const profilePictureUrl =
      isGoogle && googleSub
        ? `https://lh3.googleusercontent.com/a/${googleSub}?sz=200`
        : undefined;

    const user = await syncSupabaseUser(supaUser.id, email, {
      fullName: supaUser.user_metadata?.full_name,
      googleSub,
      profilePictureUrl,
    });

    const rankoToken = await signSession({
      sub: user.id,
      email: user.email,
      role: user.role as UserRole,
    });

    const response = NextResponse.json({ ok: true, data: { user } });
    setSessionCookie(response, rankoToken);
    return response;
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Auth sync failed", 401);
  }
}
