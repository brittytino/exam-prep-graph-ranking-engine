import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { getUserDashboard } from "@/src/modules/analytics/service";
import { fail, handleError, ok } from "@/src/common/http";
export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const { searchParams } = request.nextUrl;
    const examId = searchParams.get("examId");
    if (!examId) return fail("examId is required", 400);

    const dashboard = await getUserDashboard(session.sub, examId);
    return ok(dashboard);
  } catch (error) {
    return handleError(error, "Unauthorized");
  }
}
