import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { getDashboardData } from "@/src/modules/dashboard/service";
import { getUserTargetExams } from "@/src/modules/academic/service";
import { fail, handleError, ok } from "@/src/common/http";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);

    const targetExams = await getUserTargetExams(session.sub);
    const examId = request.nextUrl.searchParams.get("examId") || targetExams[0]?.id;

    if (!examId) {
      return ok({ onboardingRequired: true });
    }

    const data = await getDashboardData(session.sub, examId);

    return ok({
      ...data,
      targetExams,
    });
  } catch (error) {
    return handleError(error, "Failed to fetch dashboard");
  }
}
