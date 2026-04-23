import { NextRequest } from "next/server";
import { getSessionFromRequest } from "@/src/common/auth";
import { fail, ok } from "@/src/common/http";

export async function GET(request: NextRequest) {
  const session = await getSessionFromRequest(request);
  if (!session) {
    return fail("Unauthorized", 401);
  }

  return ok({
    userId: session.sub,
    email: session.email,
    role: session.role
  });
}
