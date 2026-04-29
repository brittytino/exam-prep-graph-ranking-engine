import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest, getProfileFromSession, clearSessionCookie } from "@/src/common/auth";

export async function GET(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const profile = await getProfileFromSession(session.sub);
    if (!profile) {
      // User exists in token but not in DB? Clear cookie.
      const response = NextResponse.json({ success: false, error: "User not found" }, { status: 401 });
      clearSessionCookie(response);
      return response;
    }

    return NextResponse.json({ success: true, user: profile });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Failed to fetch session" }, { status: 500 });
  }
}
