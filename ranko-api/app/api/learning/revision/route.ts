import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { db } from "@/src/common/db";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request, ["student", "creator", "admin"]);
    
    const cards = await db`
      SELECT 
        rq.id as id,
        COALESCE(q.question_ta, 'No question available for this topic') as question,
        COALESCE(q.answer_ta, '') as answer,
        t.name_ta as "topicName",
        COALESCE(q.difficulty, 'medium') as difficulty,
        rq.updated_at as "lastReviewedAt",
        rq.next_review_at as "nextReviewDue"
      FROM revision_queue rq
      JOIN topics t ON t.id = rq.topic_id
      LEFT JOIN LATERAL (
        SELECT question_ta, answer_ta, difficulty 
        FROM questions 
        WHERE topic_id = rq.topic_id 
        ORDER BY RANDOM() 
        LIMIT 1
      ) q ON true
      WHERE rq.user_id = ${session.sub} 
        AND rq.next_review_at <= NOW()
      ORDER BY rq.next_review_at ASC
      LIMIT 20
    `;

    const resultTotal = await db`
      SELECT COUNT(*) as "totalDue"
      FROM revision_queue
      WHERE user_id = ${session.sub} AND next_review_at <= NOW()
    ` as any[];
    const totalDue = resultTotal[0]?.totalDue || 0;

    // Try to get streak
    const streakRows = await db`
      SELECT current_streak as streak
      FROM user_streaks
      WHERE user_id = ${session.sub}
    ` as any[];
    const streakDays = streakRows[0]?.streak || 0;

    return NextResponse.json({
      success: true,
      data: {
        cards,
        totalDue: parseInt(totalDue as string, 10),
        newCards: 0,
        streakDays
      }
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
}
