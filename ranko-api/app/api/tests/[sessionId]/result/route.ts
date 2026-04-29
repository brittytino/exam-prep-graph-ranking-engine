import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { db } from "@/src/common/db";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ sessionId: string }> }
) {
  try {
    const session = await requireSession(request);
    const params = await context.params;
    
    const [result] = await db`
      SELECT 
        ta.*,
        ts.mode,
        ts.language,
        ts.total_questions,
        e.name_ta as exam_name_ta,
        e.name_en as exam_name_en
      FROM test_attempts ta
      JOIN test_sessions ts ON ts.id = ta.session_id
      JOIN exams e ON e.id = ta.exam_id
      WHERE ta.session_id = ${params.sessionId} AND ta.user_id = ${session.sub}
      LIMIT 1
    `;

    if (!result) {
      return NextResponse.json({ success: false, error: "Result not found" }, { status: 404 });
    }

    const answers = await db`
      SELECT 
        taa.*,
        q.question_ta,
        q.question_en,
        q.options_ta,
        q.options_en,
        q.explanation_ta,
        q.explanation_en,
        t.name_ta as topic_name_ta,
        t.name_en as topic_name_en
      FROM test_attempt_answers taa
      JOIN questions q ON q.id = taa.question_id
      JOIN topics t ON t.id = taa.topic_id
      WHERE taa.attempt_id = ${result.id}
      ORDER BY taa.created_at ASC
    `;

    return NextResponse.json({ success: true, result: { ...result, answers } });
  } catch (error: any) {
    const status = error.message === "Unauthorized" ? 401 : 500;
    return NextResponse.json({ success: false, error: error.message }, { status });
  }
}
