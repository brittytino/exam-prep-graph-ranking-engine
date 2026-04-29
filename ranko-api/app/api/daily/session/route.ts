import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { getOrCreateDailySession } from "@/src/modules/daily-engine/service";
import { getUserTargetExams } from "@/src/modules/academic/service";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    
    const targetExams = await getUserTargetExams(session.sub);
    const examId = request.nextUrl.searchParams.get('examId') || targetExams[0]?.id;

    if (!examId) {
      return NextResponse.json({ success: false, error: "No exam selected" }, { status: 400 });
    }

    const dailySession = await getOrCreateDailySession(session.sub, examId);

    return NextResponse.json({ success: true, session: dailySession });
  } catch (error: any) {
    const status = error.message === "Unauthorized" ? 401 : 500;
    return NextResponse.json({ success: false, error: error.message }, { status });
  }
}
