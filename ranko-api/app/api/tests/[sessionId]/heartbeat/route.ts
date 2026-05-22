import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { TestsController } from "@/src/modules/tests/testsController";
import { handleError } from "@/src/common/http";

export async function POST(request: NextRequest, { params }: { params: Promise<{ sessionId: string }> }) {
  try {
    const session = await requireSession(request);
    const { sessionId } = await params;
    return await TestsController.heartbeat(sessionId, session.sub);
  } catch (error) {
    return handleError(error, "Unauthorized");
  }
}
