import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession } from "@/src/common/auth";
import { fail, ok } from "@/src/common/http";
import { createQuestion } from "@/src/modules/academic/service";

const schema = z.object({
  topicId: z.string().uuid(),
  examId: z.string().uuid(),
  difficulty: z.enum(["easy", "medium", "hard"]),
  languageMode: z.enum(["ta", "en", "bilingual"]),
  questionTa: z.string().min(10),
  questionEn: z.string().optional(),
  optionTa: z.array(z.string().min(1)).min(2),
  optionEn: z.array(z.string().min(1)).optional(),
  answerIndex: z.number().int().nonnegative(),
  explanationTa: z.string().optional(),
  explanationEn: z.string().optional(),
  marks: z.number().positive(),
  negativeMarks: z.number().nonnegative(),
  isPyq: z.boolean().optional(),
  pyqYear: z.number().int().optional()
});

export async function POST(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const body = schema.parse(await request.json());
    const question = await createQuestion(body);
    return ok(question, 201);
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Unable to create question", 400);
  }
}
