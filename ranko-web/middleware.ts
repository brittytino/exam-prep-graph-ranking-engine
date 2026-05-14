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
    return NextResponse.redirect(new URL("/user", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
