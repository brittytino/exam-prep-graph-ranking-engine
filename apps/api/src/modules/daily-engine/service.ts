import { supabaseAdmin } from "@/src/common/supabase-admin";
import { generateDynamicTest, type QuestionLanguage } from "@/src/modules/tests/service";

async function bumpStreak(userId: string) {
  const today = new Date();
  const todayDate = today.toISOString().slice(0, 10);

  const { data: existing } = await supabaseAdmin
    .from("user_streaks")
    .select("id,current_streak,best_streak,last_active_date")
    .eq("user_id", userId)
    .maybeSingle();

  if (!existing) {
    await supabaseAdmin.from("user_streaks").insert({
      user_id: userId,
      current_streak: 1,
      best_streak: 1,
      last_active_date: todayDate
    });
    return { currentStreak: 1, bestStreak: 1 };
  }

  const last = existing.last_active_date;
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  let currentStreak = existing.current_streak;
  if (last === todayDate) {
    return {
      currentStreak,
      bestStreak: existing.best_streak
    };
  }

  if (last === yesterday) {
    currentStreak += 1;
  } else {
    currentStreak = 1;
  }

  const bestStreak = Math.max(existing.best_streak, currentStreak);

  await supabaseAdmin
    .from("user_streaks")
    .update({
      current_streak: currentStreak,
      best_streak: bestStreak,
      last_active_date: todayDate
    })
    .eq("id", existing.id);

  return {
    currentStreak,
    bestStreak
  };
}

async function getDailyConcept(examId: string, preferredTopicIds: string[], language: QuestionLanguage) {
  let query = supabaseAdmin
    .from("materials")
    .select("id,topic_id,title_ta,title_en,summary_ta,summary_en")
    .eq("status", "published")
    .eq("kind", "concept")
    .limit(10);

  if (preferredTopicIds.length) {
    query = query.in("topic_id", preferredTopicIds);
  } else {
    const { data: topicRows } = await supabaseAdmin.from("topics").select("id,subject_id");
    const { data: subjects } = await supabaseAdmin
      .from("subjects")
      .select("id")
      .eq("exam_id", examId)
      .limit(300);

    const subjectSet = new Set((subjects ?? []).map((subject) => subject.id));
    const topicIds = (topicRows ?? [])
      .filter((topic) => subjectSet.has(topic.subject_id))
      .map((topic) => topic.id);

    query = query.in("topic_id", topicIds.length ? topicIds : ["00000000-0000-0000-0000-000000000000"]);
  }

  const { data } = await query;
  const concept = data?.[0] ?? null;

  if (!concept) {
    return null;
  }

  return {
    id: concept.id,
    topicId: concept.topic_id,
    title: language === "en" && concept.title_en ? concept.title_en : concept.title_ta,
    summary: language === "en" && concept.summary_en ? concept.summary_en : concept.summary_ta
  };
}

export async function generateDailySession(input: {
  userId: string;
  examId: string;
  language: QuestionLanguage;
}) {
  const { data: weakTopics } = await supabaseAdmin
    .from("user_topic_stats")
    .select("topic_id")
    .eq("user_id", input.userId)
    .eq("exam_id", input.examId)
    .order("accuracy", { ascending: true })
    .limit(3);

  const topicIds = (weakTopics ?? []).map((item) => item.topic_id);
  const [testPack, concept, streak] = await Promise.all([
    generateDynamicTest({
      userId: input.userId,
      examId: input.examId,
      mode: "daily",
      count: 5,
      language: input.language,
      topicIds
    }),
    getDailyConcept(input.examId, topicIds, input.language),
    bumpStreak(input.userId)
  ]);

  const todayDate = new Date().toISOString().slice(0, 10);

  await supabaseAdmin.from("daily_sessions").upsert(
    {
      user_id: input.userId,
      exam_id: input.examId,
      session_date: todayDate,
      test_session_id: testPack.session.id,
      concept_material_id: concept?.id ?? null,
      streak_after_session: streak.currentStreak
    },
    { onConflict: "user_id,exam_id,session_date" }
  );

  return {
    date: todayDate,
    streak,
    concept,
    miniTest: testPack
  };
}
