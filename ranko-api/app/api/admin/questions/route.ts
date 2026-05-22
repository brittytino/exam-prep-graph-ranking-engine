import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { db } from "@/src/common/db";
import { queueSearchReindex } from "@/src/modules/queue/service";
import { fail, handleError, ok } from "@/src/common/http";import { z } from "zod";

export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const { searchParams } = request.nextUrl;
    const examId = searchParams.get("examId");
    const topicId = searchParams.get("topicId");

    let query = db`SELECT * FROM questions WHERE is_active = TRUE`;
    if (examId) query = db`SELECT * FROM questions WHERE exam_id = ${examId} AND is_active = TRUE`;
    if (topicId) query = db`SELECT * FROM questions WHERE topic_id = ${topicId} AND is_active = TRUE`;

    const questions = await query;
    return ok(questions);
  } catch (error) {
    return handleError(error, "Unauthorized");
  }
}

const optionSchema = z.array(z.string()).length(4);
const createSchema = z.object({
  examId: z.string().uuid(),
  topicId: z.string().uuid(),
  questionTa: z.string().min(1),
  questionEn: z.string().optional(),
  optionsTa: optionSchema,
  optionsEn: optionSchema.optional(),
  answerIndex: z.number().int().min(0).max(3),
  explanationTa: z.string().optional(),
  explanationEn: z.string().optional(),
  difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
  languageMode: z.enum(["ta", "en", "bilingual"]).default("ta"),
  marks: z.number().int().min(0).default(1),
  negativeMarks: z.number().min(0).default(0.25),
  isPyq: z.boolean().default(false),
  pyqYear: z.number().int().optional(),
});

interface AdminQuestionRow {
  id: string;
  exam_id: string;
  topic_id: string;
  question_ta: string;
  question_en: string | null;
  options_ta: string[];
  options_en: string[] | null;
  answer_index: number;
  explanation_ta: string | null;
  explanation_en: string | null;
  difficulty: string;
  language_mode: string;
  marks: number;
  negative_marks: number;
  is_pyq: boolean;
  pyq_year: number | null;
}

export async function POST(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const body = await request.json();
    const { examId, topicId, questionTa, questionEn, optionsTa, optionsEn, answerIndex, explanationTa, explanationEn, difficulty, languageMode, marks, negativeMarks, isPyq, pyqYear } = createSchema.parse(body);

    const [question] = await (db`
      INSERT INTO questions (
        exam_id, topic_id, question_ta, question_en,
        options_ta, options_en, answer_index,
        explanation_ta, explanation_en, difficulty,
        language_mode, marks, negative_marks, is_pyq, pyq_year
      ) VALUES (
        ${examId}, ${topicId}, ${questionTa}, ${questionEn || null},
        ${optionsTa}, ${optionsEn || null}, ${answerIndex},
        ${explanationTa || null}, ${explanationEn || null}, ${difficulty},
        ${languageMode}, ${marks}, ${negativeMarks}, ${isPyq}, ${pyqYear || null}
      ) RETURNING *
    ` as Promise<AdminQuestionRow[]>);

    if (!question) {
      return fail("Failed to create question");
    }

    await queueSearchReindex("question", question.id);
    return ok(question);
  } catch (error) {
    return handleError(error, "Validation error");
  }
}
