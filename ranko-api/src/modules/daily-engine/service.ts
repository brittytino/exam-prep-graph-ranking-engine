import { db } from "@/src/common/db";
import { generateTestSession } from "@/src/modules/tests/service";

export async function getOrCreateDailySession(userId: string, examId: string) {
  const today = new Date().toISOString().split('T')[0];

  const [existing] = await db`
    SELECT * FROM daily_sessions 
    WHERE user_id = ${userId} AND exam_id = ${examId} AND session_date = ${today}
    LIMIT 1
  `;

  if (existing) return existing;

  // 1. Pick a concept material (random from published materials for this exam)
  const [material] = await db`
    SELECT m.id 
    FROM materials m
    JOIN topics t ON t.id = m.topic_id
    JOIN subjects s ON s.id = t.subject_id
    WHERE s.exam_id = ${examId} AND m.status = 'published'
    ORDER BY RANDOM()
    LIMIT 1
  `;

  // 2. Generate a 5-question mini test
  const testSessionId = await generateTestSession(userId, {
    mode: 'daily',
    examId,
    language: 'ta',
    count: 5
  });

  // 3. Create daily session
  const [session] = await db`
    INSERT INTO daily_sessions (
      user_id, exam_id, session_date, test_session_id, concept_material_id
    ) VALUES (
      ${userId}, ${examId}, ${today}, ${testSessionId}, ${material?.id || null}
    )
    RETURNING *
  `;

  return session;
}

export async function completeDailySession(userId: string, sessionId: string) {
  return db.begin(async sql => {
    const [session] = await sql`
      SELECT * FROM daily_sessions WHERE id = ${sessionId} AND user_id = ${userId}
    `;
    if (!session) throw new Error("Session not found");
    if (session.streak_after_session > 0) return session;

    // 1. Check if test is completed
    const [test] = await sql`SELECT completed_at FROM test_sessions WHERE id = ${session.test_session_id}`;
    if (!test?.completed_at) throw new Error("Mini test must be completed first");

    // 2. Update streak
    const today = new Date();
    const [streak] = await sql`
      INSERT INTO user_streaks (user_id, current_streak, best_streak, last_active_date)
      VALUES (${userId}, 1, 1, CURRENT_DATE)
      ON CONFLICT (user_id) DO UPDATE SET
        current_streak = CASE 
          WHEN user_streaks.last_active_date = CURRENT_DATE THEN user_streaks.current_streak
          WHEN user_streaks.last_active_date = CURRENT_DATE - INTERVAL '1 day' THEN user_streaks.current_streak + 1
          ELSE 1
        END,
        best_streak = GREATEST(user_streaks.best_streak, 
          CASE 
            WHEN user_streaks.last_active_date = CURRENT_DATE THEN user_streaks.current_streak
            WHEN user_streaks.last_active_date = CURRENT_DATE - INTERVAL '1 day' THEN user_streaks.current_streak + 1
            ELSE 1
          END
        ),
        last_active_date = CURRENT_DATE,
        updated_at = NOW()
      RETURNING current_streak
    `;

    // 3. Update daily session
    const [updated] = await sql`
      UPDATE daily_sessions
      SET streak_after_session = ${streak.current_streak}
      WHERE id = ${sessionId}
      RETURNING *
    `;

    return updated;
  });
}
