import { NextRequest } from "next/server";
import { TestsController } from "@/src/modules/tests/testsController";
import { requireSession } from "@/src/common/auth";
import { fail, handleError } from "@/src/common/http";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    if (!session) return fail("Unauthorized", 401, "UNAUTHORIZED");

    return await TestsController.getAvailableTests(session['userId'] as string);
  } catch (error) {
    return handleError(error, "An unexpected error occurred");
  }
}
