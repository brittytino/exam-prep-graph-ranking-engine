import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { TestsController } from "@/src/modules/tests/testsController";
import { handleError } from "@/src/common/http";

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    return await TestsController.submitTest(request, session.sub);
  } catch (error) {
    return handleError(error, "Validation error");
  }
}