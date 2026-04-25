import { NextRequest } from "next/server";
import { getSessionFromRequest, getProfileFromSession } from "@/src/common/auth";
import { ok, fail } from "@/src/common/http";

export async function GET(request: NextRequest) {
  const session = await getSessionFromRequest(request);
  if (!session) {
    return fail("Unauthorized", 401);
  }

  // Fetch live profile for accurate role (not stale JWT role)
  const profile = await getProfileFromSession(session.sub);

  return ok({
    userId: session.sub,
    email: session.email,
    role: profile?.role ?? session.role,
    fullName: profile?.full_name ?? null,
    locale: profile?.locale ?? "ta-IN",
    profilePictureUrl: profile?.profile_picture_url ?? null,
  });
}
