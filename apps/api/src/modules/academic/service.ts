import { supabaseAdmin } from "@/src/common/supabase-admin";

export async function listAcademicGraph(examId?: string) {
  let examsQuery = supabaseAdmin
    .from("exams")
    .select("id,code,name_ta,name_en,is_active,sort_order")
    .order("sort_order", { ascending: true });

  if (examId) {
    examsQuery = examsQuery.eq("id", examId);
  }

  const { data: exams, error: examsError } = await examsQuery;
  if (examsError) {
    throw examsError;
  }

  if (!exams?.length) {
    return [];
  }

  const examIds = exams.map((item) => item.id);

  const [{ data: subjects }, { data: topics }] = await Promise.all([
    supabaseAdmin
      .from("subjects")
      .select("id,exam_id,name_ta,name_en,is_active,sort_order")
      .in("exam_id", examIds)
      .order("sort_order", { ascending: true }),
    supabaseAdmin
      .from("topics")
      .select("id,subject_id,name_ta,name_en,is_active,sort_order")
      .order("sort_order", { ascending: true })
  ]);

  const topicsBySubject = new Map<string, unknown[]>();
  for (const topic of topics ?? []) {
    const existing = topicsBySubject.get(topic.subject_id) ?? [];
    existing.push(topic);
    topicsBySubject.set(topic.subject_id, existing);
  }

  const subjectsByExam = new Map<string, unknown[]>();
  for (const subject of subjects ?? []) {
    const existing = subjectsByExam.get(subject.exam_id) ?? [];
    existing.push({
      ...subject,
      topics: topicsBySubject.get(subject.id) ?? []
    });
    subjectsByExam.set(subject.exam_id, existing);
  }

  return exams.map((exam) => ({
    ...exam,
    subjects: subjectsByExam.get(exam.id) ?? []
  }));
}

export async function createExam(input: {
  code: string;
  nameTa: string;
  nameEn: string;
  sortOrder?: number;
}) {
  const { data, error } = await supabaseAdmin
    .from("exams")
    .insert({
      code: input.code,
      name_ta: input.nameTa,
      name_en: input.nameEn,
      sort_order: input.sortOrder ?? 0
    })
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function createSubject(input: {
  examId: string;
  code: string;
  nameTa: string;
  nameEn: string;
  sortOrder?: number;
}) {
  const { data, error } = await supabaseAdmin
    .from("subjects")
    .insert({
      exam_id: input.examId,
      code: input.code,
      name_ta: input.nameTa,
      name_en: input.nameEn,
      sort_order: input.sortOrder ?? 0
    })
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function createTopic(input: {
  subjectId: string;
  code: string;
  nameTa: string;
  nameEn: string;
  sortOrder?: number;
}) {
  const { data, error } = await supabaseAdmin
    .from("topics")
    .insert({
      subject_id: input.subjectId,
      code: input.code,
      name_ta: input.nameTa,
      name_en: input.nameEn,
      sort_order: input.sortOrder ?? 0
    })
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function createMaterial(input: {
  topicId: string;
  creatorId: string | null;
  titleTa: string;
  titleEn: string | null;
  kind: "pdf" | "note" | "video" | "concept";
  languageMode: "ta" | "en" | "bilingual";
  cloudinaryPublicId: string;
  pricePaise: number;
  isPremium: boolean;
  status?: "draft" | "review" | "published";
}) {
  const { data, error } = await supabaseAdmin
    .from("materials")
    .insert({
      topic_id: input.topicId,
      creator_id: input.creatorId,
      title_ta: input.titleTa,
      title_en: input.titleEn,
      kind: input.kind,
      language_mode: input.languageMode,
      cloudinary_public_id: input.cloudinaryPublicId,
      price_paise: input.pricePaise,
      is_premium: input.isPremium,
      status: input.status ?? "draft"
    })
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function createQuestion(input: {
  topicId: string;
  examId: string;
  difficulty: "easy" | "medium" | "hard";
  languageMode: "ta" | "en" | "bilingual";
  questionTa: string;
  questionEn?: string;
  optionTa: string[];
  optionEn?: string[];
  answerIndex: number;
  explanationTa?: string;
  explanationEn?: string;
  marks: number;
  negativeMarks: number;
  isPyq?: boolean;
  pyqYear?: number;
}) {
  const { data, error } = await supabaseAdmin
    .from("questions")
    .insert({
      topic_id: input.topicId,
      exam_id: input.examId,
      difficulty: input.difficulty,
      language_mode: input.languageMode,
      question_ta: input.questionTa,
      question_en: input.questionEn ?? null,
      options_ta: input.optionTa,
      options_en: input.optionEn ?? null,
      answer_index: input.answerIndex,
      explanation_ta: input.explanationTa ?? null,
      explanation_en: input.explanationEn ?? null,
      marks: input.marks,
      negative_marks: input.negativeMarks,
      is_pyq: input.isPyq ?? false,
      pyq_year: input.pyqYear ?? null
    })
    .select("id,topic_id,exam_id,difficulty,language_mode")
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function listMaterialsByTopic(topicId: string, page = 1, pageSize = 20) {
  const start = (page - 1) * pageSize;
  const end = start + pageSize - 1;
  const { data, error, count } = await supabaseAdmin
    .from("materials")
    .select(
      "id,topic_id,title_ta,title_en,kind,language_mode,is_premium,price_paise,status,created_at",
      { count: "exact" }
    )
    .eq("topic_id", topicId)
    .eq("status", "published")
    .range(start, end)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return {
    items: data ?? [],
    total: count ?? 0,
    page,
    pageSize
  };
}

export async function listPricingPlans() {
  const { data, error } = await supabaseAdmin
    .from("pricing_plans")
    .select("id,code,title_ta,title_en,amount_paise,duration_days,is_active,exam_id")
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function createPricingPlan(input: {
  examId?: string | null;
  code: string;
  titleTa: string;
  titleEn: string;
  amountPaise: number;
  durationDays: number;
  isActive?: boolean;
}) {
  const { data, error } = await supabaseAdmin
    .from("pricing_plans")
    .insert({
      exam_id: input.examId ?? null,
      code: input.code,
      title_ta: input.titleTa,
      title_en: input.titleEn,
      amount_paise: input.amountPaise,
      duration_days: input.durationDays,
      is_active: input.isActive ?? true
    })
    .select("id,code,title_ta,title_en,amount_paise,duration_days,is_active,exam_id")
    .single();

  if (error) {
    throw error;
  }

  return data;
}
