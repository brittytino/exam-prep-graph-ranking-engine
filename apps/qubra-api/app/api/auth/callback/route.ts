import { NextRequest, NextResponse } from "next/server";
import { env } from "@/src/config/env";
import { syncUserTx } from "@/src/modules/auth/authRepository.server";
import { AuthRuntime } from "@/src/modules/auth/authController";
import { Redacted } from "effect";
import { signSession, setSessionCookie, type UserRole } from "@/src/common/auth";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get('code');
  const error = searchParams.get('error');

  if (error) {
    return NextResponse.redirect(`${env.WEB_BASE_URL}/login?error=${error}`);
  }

  if (!code) {
    return NextResponse.redirect(`${env.WEB_BASE_URL}/login?error=no_code`);
  }

  try {
    // Exchange code for tokens
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: Redacted.value(env.GOOGLE_CLIENT_SECRET),
        redirect_uri: `${env.APP_BASE_URL}/api/auth/callback`,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenResponse.ok) {
      const errData = await tokenResponse.json();
      throw new Error(errData.error_description || "Failed to exchange code");
    }

    const { id_token } = await tokenResponse.json();

    // Now validate id_token and get user info
    const verifyResponse = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${id_token}`);
    if (!verifyResponse.ok) throw new Error("Failed to verify ID token");

    const payload = await verifyResponse.json();

    // Sync user to our DB
    const program = syncUserTx(payload.email, env.ADMIN_MAIL || "prod.qubra@gmail.com", {
      fullName: payload.name,
      googleSub: payload.sub,
      profilePictureUrl: payload.picture
    });
    const user = await AuthRuntime.runPromise(program);

    // Sign our session token
    const sessionToken = await signSession({
      sub: user.id,
      email: user.email,
      role: user.role as UserRole
    });

    // Redirect to web app with session cookie
    const redirectPath = user.role === 'admin' ? '/internal' : '/user';
    const response = NextResponse.redirect(`${env.WEB_BASE_URL}${redirectPath}`);
    setSessionCookie(response, sessionToken);

    return response;
  } catch (error: unknown) {
    console.error("OAuth Callback Error:", error);
    return NextResponse.redirect(`${env.WEB_BASE_URL}/login?error=callback_failed`);
  }
}
