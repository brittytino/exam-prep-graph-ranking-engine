import { NextRequest, NextResponse } from "next/server";
import { loginWithGoogle } from "@/src/modules/auth/service";
import { setSessionCookie } from "@/src/common/auth";
import { env } from "@/src/config/env";
import { z } from "zod";

const postSchema = z.object({
  idToken: z.string(),
  targetExamIds: z.array(z.string().uuid()).optional(),
});

// POST is for mobile app (Google ID Token validation)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { idToken, targetExamIds } = postSchema.parse(body);

    const { token, user } = await loginWithGoogle(idToken, targetExamIds);

    const response = NextResponse.json({ success: true, user });
    setSessionCookie(response, token);

    return response;
  } catch (error: any) {
    console.error("Error in POST /api/auth/google:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Google authentication failed" },
      { status: 401 }
    );
  }
}

// GET is for web (Initiate OAuth Redirect)
export async function GET(request: NextRequest) {
  const redirectUri = `${env.APP_BASE_URL}/api/auth/callback`;
  const scope = 'openid email profile';
  
  const googleUrl = `https://accounts.google.com/o/oauth2/v2/auth?response_type=code&client_id=${env.GOOGLE_CLIENT_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent(scope)}&access_type=offline&prompt=consent`;

  return NextResponse.redirect(googleUrl);
}
