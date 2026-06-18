import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { getDoubtPost } from "@/src/modules/community/service";
import { fail, handleError, ok } from "@/src/common/http";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireSession(request);
    const resolvedParams = await params;
    const doubt = await getDoubtPost(resolvedParams.id);
    
    if (!doubt) {
      return fail("Doubt not found", 404);
    }
    
    return ok({ doubt });
  } catch (error) {
    return handleError(error, "Failed to fetch doubt details");
  }
}
