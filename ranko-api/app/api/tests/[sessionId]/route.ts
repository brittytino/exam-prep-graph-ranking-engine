import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { getTestSession } from "@/src/modules/tests/service";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ sessionId: string }> }
) {
  try {
    const session = await requireSession(request);
    const params = await context.params;
    const testSession = await getTestSession(params.sessionId, session.sub);

    if (!testSession) {
      return NextResponse.json({ success: false, error: "Test session not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, session: testSession });
  } catch (error: any) {
    const status = error.message === "Unauthorized" ? 401 : 500;
    return NextResponse.json({ success: false, error: error.message }, { status });
  }
}
