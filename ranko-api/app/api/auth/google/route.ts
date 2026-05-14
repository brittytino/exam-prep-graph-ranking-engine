import { NextRequest, NextResponse } from "next/server";
import { loginWithGoogle } from "@/src/modules/auth/service";
import { setSessionCookie } from "@/src/common/auth";
import { assertRateLimit } from "@/src/common/rate-limit";
import { z } from "zod";
import { fail, handleError, ok } from "@/src/common/http";
import { env } from "@/src/config/env";
import { syncUser } from "@/src/modules/auth/service";
import { signSession, type UserRole } from "@/src/common/auth";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get('code');
  const error = searchParams.get('error');

  const redirectUri = `${env.APP_BASE_URL}/api/auth/google`;

  if (error) {
    return NextResponse.redirect(`${env.WEB_BASE_URL}/login?error=${error}`);
  }

  if (code) {
    // Handle OAuth Callback
    try {
      const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: env.GOOGLE_CLIENT_ID,
          client_secret: env.GOOGLE_CLIENT_SECRET,
          redirect_uri: redirectUri,
          grant_type: 'authorization_code',
        }),
      });

      if (!tokenResponse.ok) {
        const errData = await tokenResponse.json();
        throw new Error(errData.error_description || "Failed to exchange code");
      }

      const { id_token } = await tokenResponse.json();

      const verifyResponse = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${id_token}`);
      if (!verifyResponse.ok) throw new Error("Failed to verify ID token");

      const payload = await verifyResponse.json();

      const user = await syncUser(payload.email, {
        fullName: payload.name,
        googleSub: payload.sub,
        profilePictureUrl: payload.picture
      });

      const sessionToken = await signSession({
        sub: user.id,
        email: user.email,
        role: user.role as UserRole
      });

      const redirectPath = user.role === 'admin' ? '/internal' : '/user';
      console.log("GOOGLE OAUTH USER:", user);
      console.log("REDIRECT PATH:", redirectPath);
      const response = NextResponse.redirect(`${env.WEB_BASE_URL}${redirectPath}`);
      setSessionCookie(response, sessionToken);

      return response;
    } catch (error: any) {
      console.error("OAuth Callback Error:", error);
      return NextResponse.redirect(`${env.WEB_BASE_URL}/login?error=callback_failed`);
    }
  }

  // Initiate OAuth Flow
  const clientId = env.GOOGLE_CLIENT_ID;
  const scope = "email profile";
  const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent(scope)}&access_type=offline&prompt=consent`;
  
  return NextResponse.redirect(authUrl);
}

const schema = z.object({
  idToken: z.string().min(1, "Google ID token is required"),
  targetExamIds: z.array(z.string().uuid()).optional().default([]),
});

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for") || "unknown";
    await assertRateLimit(`google:${ip}`, 10, 300);

    const body = await request.json();
    const { idToken, targetExamIds } = schema.parse(body);

    const { token, user } = await loginWithGoogle(idToken, targetExamIds);

    const response = ok({
      user: { id: user.id, email: user.email, role: user.role },
    });
    setSessionCookie(response, token);
    return response;
  } catch (error) {
    return handleError(error, "Validation error");
  }
}