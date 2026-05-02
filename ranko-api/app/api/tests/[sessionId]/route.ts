import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { getTestSession } from "@/src/modules/tests/service";
import { fail, handleError, ok } from "@/src/common/http";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ sessionId: string }> }
) {
  try {
    const session = await requireSession(request);
    const params = await context.params;
    const testSession = await getTestSession(params.sessionId, session.sub);

    if (!testSession) {
      return fail("Test session not found", 404);
    }

    return ok({ session: testSession });
  } catch (error) {
    return handleError(error, "Failed to fetch test session");
  }
}
