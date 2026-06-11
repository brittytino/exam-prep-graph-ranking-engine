import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const qubraSession = request.cookies.get("rk_session")?.value;
  
  // 1. Normalise /Login → /login
  if (pathname !== "/login" && pathname.toLowerCase() === "/login") {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // 2. Protected routes — require any valid session cookie
  const protectedPaths = ["/user", "/onboarding", "/admin", "/dashboard"];
  const isProtected = protectedPaths.some((p) => pathname.startsWith(p));
  const isAuthPage = pathname === "/login";

  if (isProtected && !qubraSession) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 3. Enforce Onboarding and Redirects
  if (qubraSession) {
    try {
      const payloadBase64 = qubraSession.split('.')[1];
      const payloadStr = Buffer.from(payloadBase64, 'base64').toString('utf-8');
      const payload = JSON.parse(payloadStr);
      
      const role = payload.role;
      const onboardingCompleted = payload.onboardingCompleted === true;
      const requiresOnboarding = role !== 'admin' && !onboardingCompleted;

      if (isAuthPage) {
        if (role === 'admin') {
          return NextResponse.redirect(new URL("/admin", request.url));
        } else if (requiresOnboarding) {
          return NextResponse.redirect(new URL("/onboarding", request.url));
        } else {
          return NextResponse.redirect(new URL("/user", request.url));
        }
      }

      if (isProtected && requiresOnboarding && pathname !== "/onboarding") {
        return NextResponse.redirect(new URL("/onboarding", request.url));
      }

      if (isProtected && !requiresOnboarding && pathname === "/onboarding") {
        return NextResponse.redirect(new URL("/user", request.url));
      }
    } catch (e) {
      console.error("[PROXY] Error decoding session for redirect:", e);
      if (isAuthPage) return NextResponse.redirect(new URL("/user", request.url));
    }
  }

  const response = NextResponse.next();

  // 4. Security Headers & CSP
  response.headers.set('X-DNS-Prefetch-Control', 'on');
  response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  const cspHeader = `
    default-src 'self';
    script-src 'self' 'unsafe-eval' 'unsafe-inline' https://js.stripe.com;
    style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
    img-src 'self' blob: data: https://api.dicebear.com https://lh3.googleusercontent.com https://res.cloudinary.com;
    font-src 'self' https://fonts.gstatic.com;
    connect-src 'self' ${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'};
    object-src 'none';
    base-uri 'self';
    form-action 'self';
    frame-ancestors 'none';
    block-all-mixed-content;
    upgrade-insecure-requests;
  `.replace(/\s{2,}/g, ' ').trim();
  
  response.headers.set('Content-Security-Policy', cspHeader);

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
