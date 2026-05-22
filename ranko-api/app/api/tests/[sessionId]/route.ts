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
    return await TestsController.getSession(params.sessionId, session.sub);
  } catch (error) {
    return handleError(error, "Failed to fetch test session");
  }
}
