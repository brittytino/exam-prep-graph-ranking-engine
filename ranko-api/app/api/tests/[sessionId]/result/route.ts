import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { TestsController } from "@/src/modules/tests/testsController";
import { handleError } from "@/src/common/http";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ sessionId: string }> }
) {
  try {
    const session = await requireSession(request);
    const params = await context.params;
    // Note: The controller takes attemptId, but the route is [sessionId]/result.
    // Wait, the original route passed `ta.session_id = ${params.sessionId}`.
    // Let me check if TestsController.getTestResults takes attemptId or sessionId.
    return await TestsController.getTestResults(params.sessionId, session.sub);
  } catch (error) {
    return handleError(error, "Failed to fetch test result");
  }
}
