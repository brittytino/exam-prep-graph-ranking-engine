import { supabaseAdmin } from "@/src/common/supabase-admin";

export async function getTopicLearningBundle(input: {
  userId: string;
  topicId: string;
  language: "ta" | "en";
  page?: number;
  pageSize?: number;
}) {
  const page = input.page ?? 1;
  const pageSize = input.pageSize ?? 20;
  const start = (page - 1) * pageSize;
  const end = start + pageSize - 1;

  const [{ data: topic }, { data: materials, count: totalMaterials }, { data: pyqs, count: totalPyq }] =
    await Promise.all([
      supabaseAdmin
        .from("topics")
        .select("id,name_ta,name_en,subject_id")
        .eq("id", input.topicId)
        .single(),
      supabaseAdmin
        .from("materials")
        .select(
          "id,title_ta,title_en,summary_ta,summary_en,kind,language_mode,is_premium,price_paise,created_at",
          { count: "exact" }
        )
        .eq("topic_id", input.topicId)
        .eq("status", "published")
        .range(start, end)
        .order("created_at", { ascending: false }),
      supabaseAdmin
        .from("questions")
        .select(
          "id,question_ta,question_en,options_ta,options_en,explanation_ta,explanation_en,pyq_year,difficulty",
          { count: "exact" }
        )
        .eq("topic_id", input.topicId)
        .eq("is_pyq", true)
        .eq("is_active", true)
        .range(start, end)
        .order("pyq_year", { ascending: false })
    ]);

  return {
    topic: {
      id: topic?.id,
      name: input.language === "en" && topic?.name_en ? topic.name_en : topic?.name_ta
    },
    materials: {
      items: (materials ?? []).map((item) => ({
        id: item.id,
        title: input.language === "en" && item.title_en ? item.title_en : item.title_ta,
        summary: input.language === "en" && item.summary_en ? item.summary_en : item.summary_ta,
        kind: item.kind,
        isPremium: item.is_premium,
        pricePaise: item.price_paise
      })),
      total: totalMaterials ?? 0,
      page,
      pageSize
    },
    pyq: {
      items: (pyqs ?? []).map((item) => ({
        id: item.id,
        question: input.language === "en" && item.question_en ? item.question_en : item.question_ta,
        options:
          input.language === "en" && item.options_en?.length ? item.options_en : item.options_ta,
        explanation:
          input.language === "en" && item.explanation_en ? item.explanation_en : item.explanation_ta,
        year: item.pyq_year,
        difficulty: item.difficulty
      })),
      total: totalPyq ?? 0,
      page,
      pageSize
    }
  };
}
