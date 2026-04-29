import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { getDashboardData } from "@/src/modules/dashboard/service";
import { getUserTargetExams } from "@/src/modules/academic/service";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    
    // Get primary exam (default to first target exam)
    const targetExams = await getUserTargetExams(session.sub);
    const examId = request.nextUrl.searchParams.get('examId') || targetExams[0]?.id;

    if (!examId) {
      return NextResponse.json({ success: true, data: { onboarding_required: true } });
    }

    const data = await getDashboardData(session.sub, examId);

    return NextResponse.json({ 
      success: true, 
      data: {
        ...data,
        targetExams
      }
    });
  } catch (error: any) {
    console.error("Dashboard Error:", error);
    const status = error.message === "Unauthorized" ? 401 : 500;
    return NextResponse.json({ success: false, error: error.message }, { status });
  }
}
