import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { fail, ok } from "@/src/common/http";
import { getUserDashboard } from "@/src/modules/analytics/service";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request, ["student", "creator", "admin"]);
    const examId = request.nextUrl.searchParams.get("examId");
    if (!examId) {
      return fail("Missing examId", 400);
    }

    const dashboard = await getUserDashboard(session.sub, examId);
    return ok(dashboard);
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Unable to fetch dashboard", 400);
  }
}
