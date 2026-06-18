import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { joinPod } from "@/src/modules/pods/service";
import { fail, handleError, ok } from "@/src/common/http";

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const body = await request.json();
    
    if (!body.inviteCode) {
      return fail("Invite code is required", 400);
    }
    
    const pod = await joinPod(session.sub, body.inviteCode);
    return ok({ pod });
  } catch (error) {
    return handleError(error, "Failed to join study pod");
  }
}
