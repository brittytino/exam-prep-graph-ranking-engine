import { db } from "@/src/common/db";
import { v4 as uuidv4 } from "uuid";

export interface TestConfig {
  mode: 'daily' | 'practice' | 'mock';
  examId: string;
  language: 'ta' | 'en' | 'bilingual';
  count: number;
  topicIds?: string[];
}

export async function generateTestSession(userId: string, config: TestConfig) {
  // 1. Fetch questions based on config
  let questions;
  
  if (config.mode === 'daily') {
    // For daily, pick weak topics first
    questions = await db`
      SELECT q.id, q.topic_id
      FROM questions q
      LEFT JOIN user_topic_stats uts ON uts.topic_id = q.topic_id AND uts.user_id = ${userId}
      WHERE q.exam_id = ${config.examId} AND q.is_active = TRUE
      ORDER BY COALESCE(uts.accuracy, 0) ASC, RANDOM()
      LIMIT ${config.count}
    `;
  } else if (config.topicIds && config.topicIds.length > 0) {
    questions = await db`
      SELECT id, topic_id
      FROM questions
      WHERE exam_id = ${config.examId} AND topic_id IN (${config.topicIds}) AND is_active = TRUE
      ORDER BY RANDOM()
      LIMIT ${config.count}
    `;
  } else {
    questions = await db`
      SELECT id, topic_id
      FROM questions
      WHERE exam_id = ${config.examId} AND is_active = TRUE
      ORDER BY RANDOM()
      LIMIT ${config.count}
    `;
  }

  if (questions.length === 0) throw new Error("No questions found for this configuration");

  // 2. Create test session
  const [session] = await db`
    INSERT INTO test_sessions (
      user_id, exam_id, mode, language, total_questions, config_json
    ) VALUES (
      ${userId}, ${config.examId}, ${config.mode}, ${config.language}, ${questions.length}, ${JSON.stringify(config)}
    )
    RETURNING id
  `;

  // 3. Create session items
  const items = questions.map((q, idx) => ({
    session_id: session.id,
    question_id: q.id,
    topic_id: q.topic_id,
    sort_order: idx + 1
  }));

  await db`
    INSERT INTO test_session_items ${db(items)}
  `;

  return session.id;
}

export async function getTestSession(sessionId: string, userId: string) {
  const [session] = await db`
    SELECT * FROM test_sessions WHERE id = ${sessionId} AND user_id = ${userId}
  `;

  if (!session) return null;

  const questions = await db`
    SELECT 
      q.id, q.question_ta, q.question_en, q.options_ta, q.options_en, 
      q.difficulty, q.language_mode, q.marks, q.is_pyq, q.pyq_year,
      tsi.sort_order
    FROM test_session_items tsi
    JOIN questions q ON q.id = tsi.question_id
    WHERE tsi.session_id = ${sessionId}
    ORDER BY tsi.sort_order ASC
  `;

  return { ...session, questions };
}

export async function submitTest(userId: string, sessionId: string, answers: { questionId: string, selectedIndex: number | null }[], elapsedSeconds: number = 0) {
  return db.begin(async sql => {
    // 1. Get session and questions
    const [session] = await sql`
      SELECT id, exam_id, completed_at FROM test_sessions WHERE id = ${sessionId} AND user_id = ${userId}
    `;
    if (!session) throw new Error("Session not found");
    if (session.completed_at) throw new Error("Session already submitted");

    const questions = await sql`
      SELECT q.id, q.topic_id, q.answer_index, q.marks, q.negative_marks
      FROM test_session_items tsi
      JOIN questions q ON q.id = tsi.question_id
      WHERE tsi.session_id = ${sessionId}
    `;

    // 2. Calculate scores
    let totalScore = 0;
    let maxScore = 0;
    let correctCount = 0;
    let wrongCount = 0;
    let attemptedCount = 0;

    const answerDetails = [];

    for (const q of questions) {
      maxScore += Number(q.marks);
      const userAns = answers.find(a => a.questionId === q.id);
      const isCorrect = userAns?.selectedIndex === q.answer_index;
      
      let marksAwarded = 0;
      if (userAns && userAns.selectedIndex !== null) {
        attemptedCount++;
        if (isCorrect) {
          correctCount++;
          marksAwarded = Number(q.marks);
        } else {
          wrongCount++;
          marksAwarded = -Number(q.negative_marks);
        }
      }

      totalScore += marksAwarded;
      answerDetails.push({
        question_id: q.id,
        topic_id: q.topic_id,
        selected_index: userAns?.selectedIndex ?? null,
        correct_index: q.answer_index,
        is_correct: isCorrect,
        marks_awarded: marksAwarded
      });
    }

    // 3. Mark session as completed
    await sql`UPDATE test_sessions SET completed_at = NOW() WHERE id = ${sessionId}`;

    // 4. Store test attempt
    const accuracy = attemptedCount > 0 ? (correctCount / attemptedCount) * 100 : 0;
    const [attempt] = await sql`
      INSERT INTO test_attempts (
        session_id, user_id, exam_id, score, max_score, 
        attempted_count, correct_count, wrong_count, 
        elapsed_seconds, accuracy
      ) VALUES (
        ${sessionId}, ${userId}, ${session.exam_id}, ${totalScore}, ${maxScore},
        ${attemptedCount}, ${correctCount}, ${wrongCount},
        ${elapsedSeconds}, ${accuracy}
      )
      RETURNING id
    `;

    // 5. Store individual answers
    const attemptAnswers = answerDetails.map(a => ({
      attempt_id: attempt.id,
      ...a
    }));
    await sql`INSERT INTO test_attempt_answers ${db(attemptAnswers)}`;

    // 6. Update user topic stats
    for (const detail of answerDetails) {
      await sql`
        INSERT INTO user_topic_stats (user_id, exam_id, topic_id, attempt_count, correct_count, accuracy)
        VALUES (
          ${userId}, ${session.exam_id}, ${detail.topic_id}, 1, ${detail.is_correct ? 1 : 0}, ${detail.is_correct ? 100 : 0}
        )
        ON CONFLICT (user_id, exam_id, topic_id) DO UPDATE SET
          attempt_count = user_topic_stats.attempt_count + 1,
          correct_count = user_topic_stats.correct_count + (CASE WHEN ${detail.is_correct} THEN 1 ELSE 0 END),
          accuracy = ((user_topic_stats.correct_count + (CASE WHEN ${detail.is_correct} THEN 1 ELSE 0 END))::FLOAT / (user_topic_stats.attempt_count + 1)) * 100,
          updated_at = NOW()
      `;
    }

    return attempt.id;
  });
}

export async function getLeaderboard(examId: string, limit: number = 20) {
  return db`
    SELECT 
      u.full_name, 
      u.profile_picture_url,
      AVG(ta.accuracy) as avg_accuracy,
      SUM(ta.correct_count) as total_correct,
      COUNT(ta.id) as tests_completed
    FROM test_attempts ta
    JOIN users u ON u.id = ta.user_id
    WHERE ta.exam_id = ${examId}
    GROUP BY u.id, u.full_name, u.profile_picture_url
    HAVING COUNT(ta.id) >= 1
    ORDER BY avg_accuracy DESC, total_correct DESC
    LIMIT ${limit}
  `;
}
