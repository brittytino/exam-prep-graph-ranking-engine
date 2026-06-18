import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { addHumanAnswer } from "@/src/modules/community/service";
import { fail, handleError, ok } from "@/src/common/http";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession(request);
    const resolvedParams = await params;
    const body = await request.json();
    
    if (!body.body) {
      return fail("Answer body is required", 400);
    }
    
    const answer = await addHumanAnswer(session.sub, resolvedParams.id, body.body);
    return ok({ answer });
  } catch (error) {
    return handleError(error, "Failed to submit answer");
  }
}
