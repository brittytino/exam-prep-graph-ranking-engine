import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { setSessionCookie } from "@/src/common/auth";
import { fail } from "@/src/common/http";
import { exchangeCodeForSession } from "@/src/modules/auth/service";

const schema = z.object({
  code: z.string().min(1),
  targetExamIds: z.array(z.string().uuid()).default([]),
});

/**
 * POST /api/auth/callback
 * Called by the web frontend after Supabase redirects with ?code=...
 * Exchanges the PKCE code for a session, syncs user, sets Ranko session cookie.
 */
export async function POST(request: NextRequest) {
  try {
    const body = schema.parse(await request.json());
    const result = await exchangeCodeForSession(body.code, body.targetExamIds);
    const response = NextResponse.json({ ok: true, data: { user: result.user } });
    setSessionCookie(response, result.token);
    return response;
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Auth callback failed", 401);
  }
}
