import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { getUserDashboard } from "@/src/modules/analytics/service";
import { ok, fail } from "@/src/common/http";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const { searchParams } = request.nextUrl;
    const examId = searchParams.get("examId") || undefined;

    const dashboard = await getUserDashboard(session.sub, examId);
    return ok(dashboard);
  } catch (error) {
    if (error.message === "Unauthorized") return fail("Unauthorized", 401);
    console.error("Analytics Error:", error);
    return fail("Failed to fetch analytics", 500);
  }
}
