import { getRedis } from "@/src/common/redis";
import { supabaseAdmin } from "@/src/common/supabase-admin";
import { publishQueueEvent } from "@/src/common/rabbitmq";

export type QuestionLanguage = "ta" | "en";

export interface GenerateTestInput {
  userId: string;
  examId: string;
  mode: "daily" | "practice" | "mock";
  count: number;
  language: QuestionLanguage;
  topicIds?: string[];
}

function shuffle<T>(input: T[]) {
  const cloned = [...input];
  for (let i = cloned.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const current = cloned[i]!;
    const target = cloned[j]!;
    cloned[i] = target;
    cloned[j] = current;
  }
  return cloned;
}

async function getWeakTopics(userId: string, examId: string, limit = 5) {
  const { data } = await supabaseAdmin
    .from("user_topic_stats")
    .select("topic_id, accuracy,attempt_count")
    .eq("user_id", userId)
    .eq("exam_id", examId)
    .order("accuracy", { ascending: true })
    .order("attempt_count", { ascending: false })
    .limit(limit);

  return (data ?? []).map((item) => item.topic_id);
}

async function fetchQuestionsForTest(
  examId: string,
  count: number,
  preferredTopicIds: string[] = []
): Promise<
  Array<{
    id: string;
    topic_id: string;
    difficulty: "easy" | "medium" | "hard";
    question_ta: string;
    question_en: string | null;
    options_ta: string[];
    options_en: string[] | null;
    answer_index: number;
    marks: number;
    negative_marks: number;
  }>
> {
  let query = supabaseAdmin
    .from("questions")
    .select(
      "id,topic_id,difficulty,question_ta,question_en,options_ta,options_en,answer_index,marks,negative_marks"
    )
    .eq("exam_id", examId)
    .eq("is_active", true)
    .limit(Math.max(count * 4, 30));

  if (preferredTopicIds.length) {
    query = query.in("topic_id", preferredTopicIds);
  }

  const { data, error } = await query;
  if (error) {
    throw error;
  }

  const selected = shuffle(data ?? []).slice(0, count);
  if (selected.length < count) {
    const fallback = await supabaseAdmin
      .from("questions")
      .select(
        "id,topic_id,difficulty,question_ta,question_en,options_ta,options_en,answer_index,marks,negative_marks"
      )
      .eq("exam_id", examId)
      .eq("is_active", true)
      .limit(count * 3);

    const merged = new Map<string, (typeof selected)[number]>();
    for (const item of [...selected, ...(fallback.data ?? [])]) {
      merged.set(item.id, item);
    }
    return shuffle(Array.from(merged.values())).slice(0, count);
  }

  return selected;
}

export async function generateDynamicTest(input: GenerateTestInput) {
  const preferredTopics = input.topicIds?.length
    ? input.topicIds
    : await getWeakTopics(input.userId, input.examId, 8);

  const questionRows = await fetchQuestionsForTest(input.examId, input.count, preferredTopics);
  if (!questionRows.length) {
    throw new Error("No questions available");
  }

  const { data: session, error: sessionError } = await supabaseAdmin
    .from("test_sessions")
    .insert({
      user_id: input.userId,
      exam_id: input.examId,
      mode: input.mode,
      language: input.language,
      total_questions: questionRows.length,
      config_json: {
        preferredTopics,
        generatedAt: new Date().toISOString()
      }
    })
    .select("id, user_id, exam_id, mode, language, total_questions, created_at")
    .single();

  if (sessionError || !session) {
    throw sessionError ?? new Error("Unable to create session");
  }

  await supabaseAdmin.from("test_session_items").insert(
    questionRows.map((question, index) => ({
      session_id: session.id,
      question_id: question.id,
      topic_id: question.topic_id,
      sort_order: index + 1
    }))
  );

  const payloadQuestions = questionRows.map((question, index) => ({
    questionId: question.id,
    order: index + 1,
    topicId: question.topic_id,
    difficulty: question.difficulty,
    marks: question.marks,
    negativeMarks: question.negative_marks,
    question:
      input.language === "en" && question.question_en ? question.question_en : question.question_ta,
    options:
      input.language === "en" && question.options_en?.length ? question.options_en : question.options_ta
  }));

  await publishQueueEvent("tests.generated", {
    sessionId: session.id,
    userId: input.userId,
    examId: input.examId,
    mode: input.mode,
    questionCount: payloadQuestions.length
  });

  return {
    session,
    questions: payloadQuestions
  };
}

export async function submitTestSession(input: {
  sessionId: string;
  userId: string;
  answers: Record<string, number | null>;
  elapsedSeconds: number;
}) {
  const { data: session } = await supabaseAdmin
    .from("test_sessions")
    .select("id,user_id,exam_id,mode,total_questions")
    .eq("id", input.sessionId)
    .single();

  if (!session || session.user_id !== input.userId) {
    throw new Error("Invalid test session");
  }

  const { data: sessionItems, error } = await supabaseAdmin
    .from("test_session_items")
    .select("question_id,topic_id,sort_order,questions(answer_index,marks,negative_marks)")
    .eq("session_id", session.id)
    .order("sort_order", { ascending: true });

  if (error || !sessionItems?.length) {
    throw error ?? new Error("Missing session questions");
  }

  let correctCount = 0;
  let wrongCount = 0;
  let attemptedCount = 0;
  let score = 0;
  let maxScore = 0;

  const answerRows: Array<{
    attempt_id?: string;
    question_id: string;
    topic_id: string;
    selected_index: number | null;
    correct_index: number;
    is_correct: boolean;
    marks_awarded: number;
  }> = [];

  const topicAccumulator = new Map<string, { attempts: number; correct: number }>();

  for (const item of sessionItems) {
    const question = Array.isArray(item.questions) ? item.questions[0] : item.questions;
    if (!question) {
      continue;
    }

    const selected = input.answers[item.question_id] ?? null;
    const isAttempted = selected !== null && selected !== undefined;
    const isCorrect = isAttempted && Number(selected) === Number(question.answer_index);

    maxScore += Number(question.marks);

    if (isAttempted) {
      attemptedCount += 1;
      if (isCorrect) {
        correctCount += 1;
        score += Number(question.marks);
      } else {
        wrongCount += 1;
        score -= Number(question.negative_marks);
      }

      const aggregate = topicAccumulator.get(item.topic_id) ?? { attempts: 0, correct: 0 };
      aggregate.attempts += 1;
      aggregate.correct += isCorrect ? 1 : 0;
      topicAccumulator.set(item.topic_id, aggregate);
    }

    answerRows.push({
      question_id: item.question_id,
      topic_id: item.topic_id,
      selected_index: isAttempted ? Number(selected) : null,
      correct_index: Number(question.answer_index),
      is_correct: Boolean(isCorrect),
      marks_awarded: isCorrect ? Number(question.marks) : isAttempted ? -Number(question.negative_marks) : 0
    });
  }

  const accuracy = attemptedCount ? (correctCount / attemptedCount) * 100 : 0;

  const { data: attempt, error: attemptError } = await supabaseAdmin
    .from("test_attempts")
    .insert({
      session_id: session.id,
      user_id: input.userId,
      exam_id: session.exam_id,
      score,
      max_score: maxScore,
      correct_count: correctCount,
      wrong_count: wrongCount,
      attempted_count: attemptedCount,
      elapsed_seconds: input.elapsedSeconds,
      accuracy
    })
    .select("id, score")
    .single();

  if (attemptError || !attempt) {
    throw attemptError ?? new Error("Unable to create attempt");
  }

  await supabaseAdmin.from("test_attempt_answers").insert(
    answerRows.map((row) => ({
      ...row,
      attempt_id: attempt.id
    }))
  );

  await supabaseAdmin
    .from("test_sessions")
    .update({ completed_at: new Date().toISOString() })
    .eq("id", session.id);

  for (const [topicId, aggregate] of topicAccumulator.entries()) {
    const { data: existing } = await supabaseAdmin
      .from("user_topic_stats")
      .select("id,attempt_count,correct_count")
      .eq("user_id", input.userId)
      .eq("exam_id", session.exam_id)
      .eq("topic_id", topicId)
      .maybeSingle();

    const attemptCount = (existing?.attempt_count ?? 0) + aggregate.attempts;
    const correctTotal = (existing?.correct_count ?? 0) + aggregate.correct;
    const topicAccuracy = attemptCount ? (correctTotal / attemptCount) * 100 : 0;

    await supabaseAdmin.from("user_topic_stats").upsert(
      {
        id: existing?.id,
        user_id: input.userId,
        exam_id: session.exam_id,
        topic_id: topicId,
        attempt_count: attemptCount,
        correct_count: correctTotal,
        accuracy: topicAccuracy,
        updated_at: new Date().toISOString()
      },
      { onConflict: "user_id,exam_id,topic_id" }
    );
  }

  let rank: number | null = null;
  let totalUsers = 0;
  const leaderboardKey = `lb:exam:${session.exam_id}`;

  try {
    const redis = getRedis();
    await redis.zadd(leaderboardKey, score, input.userId);
    const [redisRank, redisTotal] = await Promise.all([
      redis.zrevrank(leaderboardKey, input.userId),
      redis.zcard(leaderboardKey)
    ]);
    rank = redisRank;
    totalUsers = redisTotal;
  } catch (error) {
    console.error("Leaderboard cache update skipped", {
      examId: session.exam_id,
      userId: input.userId,
      error: error instanceof Error ? error.message : "unknown"
    });

    // Fallback percentile from persisted attempts when Redis is unavailable.
    const [{ count: totalCount }, { count: higherCount }] = await Promise.all([
      supabaseAdmin
        .from("test_attempts")
        .select("id", { count: "exact", head: true })
        .eq("exam_id", session.exam_id),
      supabaseAdmin
        .from("test_attempts")
        .select("id", { count: "exact", head: true })
        .eq("exam_id", session.exam_id)
        .gt("score", score)
    ]);

    totalUsers = totalCount ?? 0;
    rank = higherCount === null ? null : higherCount;
  }

  const percentile = rank === null || totalUsers === 0 ? 0 : ((totalUsers - rank) / totalUsers) * 100;

  await supabaseAdmin.from("test_attempts").update({ percentile }).eq("id", attempt.id);

  await publishQueueEvent("leaderboard.recalculate", {
    examId: session.exam_id,
    userId: input.userId,
    attemptId: attempt.id
  });

  return {
    attemptId: attempt.id,
    examId: session.exam_id,
    score,
    maxScore,
    attemptedCount,
    correctCount,
    wrongCount,
    accuracy,
    percentile,
    rank: rank === null ? null : rank + 1,
    totalUsers
  };
}

export async function getLeaderboard(examId: string, limit = 50) {
  const leaderboardKey = `lb:exam:${examId}`;
  let rows: string[] = [];

  try {
    const redis = getRedis();
    rows = await redis.zrevrange(leaderboardKey, 0, Math.max(limit - 1, 0), "WITHSCORES");
  } catch (error) {
    console.error("Leaderboard cache read skipped", {
      examId,
      error: error instanceof Error ? error.message : "unknown"
    });
  }

  const pairs: Array<{ userId: string; score: number }> = [];
  for (let i = 0; i < rows.length; i += 2) {
    const userId = rows[i];
    const scoreRaw = rows[i + 1];
    if (!userId || scoreRaw === undefined) {
      continue;
    }

    pairs.push({
      userId,
      score: Number(scoreRaw)
    });
  }

  if (!pairs.length) {
    const { data: attempts } = await supabaseAdmin
      .from("test_attempts")
      .select("user_id,score,users(full_name,email)")
      .eq("exam_id", examId)
      .order("score", { ascending: false })
      .limit(limit * 5);

    const seen = new Set<string>();
    const fallbackRows: Array<{ rank: number; userId: string; name: string; score: number }> = [];

    for (const attempt of attempts ?? []) {
      if (!attempt.user_id || seen.has(attempt.user_id)) {
        continue;
      }

      seen.add(attempt.user_id);
      const linkedUser = Array.isArray(attempt.users) ? attempt.users[0] : attempt.users;
      fallbackRows.push({
        rank: fallbackRows.length + 1,
        userId: attempt.user_id,
        name: linkedUser?.full_name ?? linkedUser?.email ?? "Unknown",
        score: Number(attempt.score)
      });

      if (fallbackRows.length >= limit) {
        break;
      }
    }

    return fallbackRows;
  }

  const userIds = pairs.map((item) => item.userId);
  const { data: users } = await supabaseAdmin.from("users").select("id,full_name,email").in("id", userIds);

  const userById = new Map((users ?? []).map((user) => [user.id, user]));
  return pairs.map((pair, index) => {
    const user = userById.get(pair.userId);
    return {
      rank: index + 1,
      userId: pair.userId,
      name: user?.full_name ?? user?.email ?? "Unknown",
      score: pair.score
    };
  });
}
