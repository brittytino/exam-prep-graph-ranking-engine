import { db } from "@/src/common/db";

export async function listExams() {
  return db`
    SELECT id, code, name_ta, name_en, sort_order
    FROM exams
    WHERE is_active = TRUE
    ORDER BY sort_order ASC
  `;
}

export async function getExamHierarchy(examId: string) {
  interface SubjectRow {
    id: string;
    code: string;
    name_ta: string;
    name_en: string;
    topics?: any[];
  }

  const subjects = (await db`
    SELECT id, code, name_ta, name_en
    FROM subjects
    WHERE exam_id = ${examId} AND is_active = TRUE
    ORDER BY sort_order ASC
  `) as unknown as SubjectRow[];

  for (const subject of subjects) {
    subject.topics = await db`
      SELECT id, code, name_ta, name_en
      FROM topics
      WHERE subject_id = ${subject.id} AND is_active = TRUE
      ORDER BY sort_order ASC
    `;
  }

  return subjects;
}

export async function getUserTargetExams(userId: string): Promise<ExamRow[]> {
  return db`
    SELECT e.id, e.code, e.name_ta, e.name_en
    FROM exams e
    JOIN user_target_exams ute ON ute.exam_id = e.id
    WHERE ute.user_id = ${userId}
    ORDER BY e.sort_order ASC
  ` as Promise<ExamRow[]>;
}
export async function createSubject(data: any) {
  return db`
    INSERT INTO subjects (exam_id, code, name_ta, name_en, sort_order)
    VALUES (${data.examId}, ${data.code}, ${data.nameTa}, ${data.nameEn}, ${data.sortOrder || 0})
    RETURNING *
  `;
}

export async function createTopic(data: any) {
  return db`
    INSERT INTO topics (subject_id, code, name_ta, name_en, sort_order)
    VALUES (${data.subjectId}, ${data.code}, ${data.nameTa}, ${data.nameEn}, ${data.sortOrder || 0})
    RETURNING *
  `;
}

export async function createQuestion(data: any) {
  return db`
    INSERT INTO questions (
      topic_id, exam_id, difficulty, language_mode, question_ta, question_en, 
      options_ta, options_en, answer_index, explanation_ta, explanation_en, 
      marks, negative_marks, is_pyq, pyq_year
    ) VALUES (
      ${data.topicId}, ${data.examId}, ${data.difficulty}, ${data.languageMode}, ${data.questionTa}, ${data.questionEn || null},
      ${data.optionsTa}, ${data.optionsEn || null}, ${data.answerIndex}, ${data.explanationTa || null}, ${data.explanationEn || null},
      ${data.marks}, ${data.negativeMarks}, ${data.isPyq || false}, ${data.pyqYear || null}
    )
    RETURNING *
  `;
}

export async function createMaterial(data: any) {
  return db`
    INSERT INTO materials (
      topic_id, creator_id, title_ta, title_en, kind, language_mode, 
      cloudinary_public_id, price_paise, is_premium, status
    ) VALUES (
      ${data.topicId}, ${data.creatorId}, ${data.titleTa}, ${data.titleEn}, ${data.kind}, ${data.languageMode},
      ${data.cloudinaryPublicId}, ${data.pricePaise}, ${data.isPremium}, ${data.status || 'published'}
    )
    RETURNING *
  `;
}

export async function listPricingPlans() {
  return db`SELECT * FROM pricing_plans ORDER BY amount_paise ASC`;
}

export async function createPricingPlan(data: any) {
  return db`
    INSERT INTO pricing_plans (exam_id, code, title_ta, title_en, amount_paise, duration_days, is_active)
    VALUES (${data.examId || null}, ${data.code}, ${data.titleTa}, ${data.titleEn}, ${data.amountPaise}, ${data.durationDays}, ${data.isActive ?? true})
    RETURNING *
  `;
}

export async function createExam(data: any) {
  return db`
    INSERT INTO exams (code, name_ta, name_en, sort_order)
    VALUES (${data.code}, ${data.nameTa}, ${data.nameEn}, ${data.sortOrder || 0})
    RETURNING *
  `;
}

export interface ExamRow {
  id: string;
  code: string;
  name_ta: string;
  name_en: string;
  exam_date?: Date | null;
  is_active?: boolean;
  sort_order?: number;
  created_at?: Date;
  updated_at?: Date;
  subjects?: any[];
}

export async function listAcademicGraph(examId?: string) {
  let exams: ExamRow[];
  if (examId) {
    exams = await (db`SELECT * FROM exams WHERE id = ${examId}` as Promise<ExamRow[]>);
  } else {
    exams = await (db`SELECT * FROM exams ORDER BY sort_order ASC` as Promise<ExamRow[]>);
  }
  for (const exam of exams) {
    exam.subjects = await getExamHierarchy(exam.id);
  }
  return exams;
}

