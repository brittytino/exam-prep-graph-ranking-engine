import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { getOrCreateDailySession } from "@/src/modules/daily-engine/service";
import { getUserTargetExams } from "@/src/modules/academic/service";
import { TestsRuntime } from "@/src/modules/tests/testsController";
import { getTestSessionEffect } from "@/src/modules/tests/testsService.server";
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

    interface StreakRow {
      current_streak: number;
    }

    const [streakRow] = await (db`
      SELECT current_streak FROM user_streaks WHERE user_id = ${session.sub} LIMIT 1
    ` as Promise<StreakRow[]>);

    let miniTest = null;
    if (dailySession.test_session_id) {
      const testProgram = getTestSessionEffect(dailySession.test_session_id, session.sub);
      const testSession = await TestsRuntime.runPromise(testProgram).catch(() => null);
      if (testSession) {
        interface QItem {
          question: {
            id: string;
            questionTa: string | null;
            questionEn: string | null;
            optionsTa: string[] | null;
            optionsEn: string[] | null;
            marks: number | null;
            negativeMarks: number | null;
          };
        }
        const sessionWithItems = testSession as unknown as { items?: QItem[] };
        const questions = (sessionWithItems.items || []).map((item, idx: number) => {
          const q = item.question;
          return {
            questionId: q.id,
            order: idx + 1,
            question: q.questionTa || q.questionEn || "",
            options: q.optionsTa || q.optionsEn || ["", "", "", ""],
            marks: Number(q.marks || 1),
            negativeMarks: Number(q.negativeMarks || 0.25),
          };
        });

        miniTest = {
          sessionId: dailySession.test_session_id,
          questions,
        };
      }
    }

    interface DailyConceptMaterialRow {
      id: string;
      title_ta: string;
      title_en: string | null;
      summary_ta: string | null;
      summary_en: string | null;
      kind: string;
    }

    let concept = null;
    if (dailySession.concept_material_id) {
      const [material] = await (db`
        SELECT id, title_ta, title_en, summary_ta, summary_en, kind FROM materials WHERE id = ${dailySession.concept_material_id}
      ` as Promise<DailyConceptMaterialRow[]>);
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