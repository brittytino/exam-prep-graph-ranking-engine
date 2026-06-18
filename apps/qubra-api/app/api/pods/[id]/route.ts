import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { getPodFeed, getPodMembers } from "@/src/modules/pods/service";
import { fail, handleError, ok } from "@/src/common/http";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession(request);
    const resolvedParams = await params;
    const podId = resolvedParams.id;
    
    if (!podId) {
      return fail("Pod ID is required", 400);
    }
    
    const feed = await getPodFeed(podId);
    const members = await getPodMembers(podId);
    
    // Check if user is a member
    const isMember = members.some((m: any) => m.userId === session.sub);
    if (!isMember) {
      return fail("Not a member of this pod", 403);
    }
    
    return ok({ feed, members });
  } catch (error) {
    return handleError(error, "Failed to fetch pod details");
  }
}
