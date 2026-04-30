import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { getOrCreateDailySession } from "@/src/modules/daily-engine/service";
import { getUserTargetExams } from "@/src/modules/academic/service";
import { getTestSession } from "@/src/modules/tests/service";
import { db } from "@/src/common/db";
import { fail, handleError, ok } from "@/src/common/http";
export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);

    const targetExams = await getUserTargetExams(session.sub);
    const examId = request.nextUrl.searchParams.get("examId") || targetExams[0]?.id;

    if (!examId) {
      return fail("No exam selected", 400);
    }

    const dailySession = await getOrCreateDailySession(session.sub, examId);

    const [streakRow] = await db`
      SELECT current_streak FROM user_streaks WHERE user_id = ${session.sub} LIMIT 1
    `;

    let miniTest = null;
    if (dailySession.test_session_id) {
      const testSession = await getTestSession(dailySession.test_session_id, session.sub);
      if (testSession) {
        const questions = (testSession.questions || []).map((q: any, idx: number) => ({
          questionId: q.id,
          order: idx + 1,
          question: q.question_ta || q.question_en || "",
          options: q.options_ta || q.options_en || ["", "", "", ""],
          marks: Number(q.marks || 1),
          negativeMarks: Number(q.negative_marks || 0.25),
        }));

        miniTest = {
          sessionId: dailySession.test_session_id,
          questions,
        };
      }
    }

    let concept = null;
    if (dailySession.concept_material_id) {
      const [material] = await db`
        SELECT id, title_ta, title_en, summary_ta, summary_en, kind FROM materials WHERE id = ${dailySession.concept_material_id}
      `;
      if (material) {
        concept = {
          id: material.id,
          title: material.title_en || material.title_ta,
          summary: material.summary_en || material.summary_ta,
          kind: material.kind,
        };
      }
    }

    return ok({
      date: dailySession.session_date,
      streak: { currentStreak: streakRow?.current_streak || 0 },
      miniTest,
      concept,
    });
  } catch (error) {
    return handleError(error, "Unauthorized");
  }
}