import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const rankoSession = request.cookies.get("rk_session")?.value;
  
  console.log(`[MIDDLEWARE] Path: ${pathname} | Cookie exists: ${!!rankoSession}`);

  // 1. Normalise /Login → /login
  if (pathname !== "/login" && pathname.toLowerCase() === "/login") {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // 2. Protected routes — require any valid session cookie
  const protectedPaths = ["/user", "/onboarding", "/internal", "/dashboard"];
  const isProtected = protectedPaths.some((p) => pathname.startsWith(p));
  const isAuthPage = pathname === "/login";

  if (isProtected && !rankoSession) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 3. Redirect already-authenticated users away from /login
  if (isAuthPage && rankoSession) {
    try {
      // Simple decode to check role without full verification in middleware
      const payloadBase64 = rankoSession.split('.')[1];
      const payloadStr = Buffer.from(payloadBase64, 'base64').toString('utf-8');
      const payload = JSON.parse(payloadStr);
      console.log("[MIDDLEWARE] Decoded payload:", payload);
      
      if (payload.role === 'admin') {
        return NextResponse.redirect(new URL("/internal", request.url));
      }
    } catch (e) {
      console.error("[MIDDLEWARE] Error decoding session for redirect:", e);
    }
    
    return NextResponse.redirect(new URL("/user", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
