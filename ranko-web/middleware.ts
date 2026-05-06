import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const rankoSession = request.cookies.get("ranko_session")?.value;

  // 1. Define paths
  const protectedPaths = ["/dashboard", "/onboarding", "/internal"];
  const isProtected = protectedPaths.some((p) => pathname.startsWith(p));
  const isAuthPage = pathname.toLowerCase() === "/login";

  // Redirect /Login to /login
  if (pathname !== "/login" && isAuthPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // 2. Auth checks
  if (isProtected && !rankoSession) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthPage && rankoSession) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // 3. Optional: Deep verification for internal (admin) routes
  // This is better done in the Server Component layout to avoid blocking every request
  // but for high security, we could fetch /api/auth/me here.

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
