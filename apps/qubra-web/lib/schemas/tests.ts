import { z } from "zod";

export const TestModeSchema = z.enum(["daily", "practice", "mock"]);
export const TestLanguageSchema = z.enum(["ta", "en", "bilingual"]);

export const GenerateTestRequestSchema = z.object({
  mode: TestModeSchema,
  examId: z.string(),
  language: TestLanguageSchema,
  count: z.number(),
  topicIds: z.array(z.string()).optional(),
  durationMinutes: z.number().optional(),
});

export const GenerateTestResponseSchema = z.object({
  sessionId: z.string(),
});

export const ClientAnswerSchema = z.object({
  questionId: z.string(),
  selectedIndex: z.number().nullable(),
});

export const SubmitTestRequestSchema = z.object({
  sessionId: z.string(),
  answers: z.array(ClientAnswerSchema),
  elapsedSeconds: z.number().optional(),
});

export const SubmitTestResponseSchema = z.object({
  attemptId: z.string(),
});

export const QuestionOptionSchema = z.object({
  id: z.string().optional(),
  text: z.string(),
});

export const TestQuestionSchema = z.object({
  id: z.string(),
  questionTa: z.string().nullable(),
  questionEn: z.string().nullable(),
  optionsTa: z.any().nullable(), // Prisma Json fields
  optionsEn: z.any().nullable(),
  difficulty: z.enum(["easy", "medium", "hard"]).nullable(),
  languageMode: TestLanguageSchema,
  marks: z.number(),
  isPyq: z.boolean(),
  pyqYear: z.number().nullable(),
});

export const TestSessionItemSchema = z.object({
  id: z.string(),
  questionId: z.string(),
  sortOrder: z.number(),
  question: TestQuestionSchema,
});

export const TestSessionDataSchema = z.object({
  id: z.string(),
  examId: z.string(),
  mode: TestModeSchema,
  status: z.enum(["active", "expired", "submitted", "abandoned"]),
  serverDeadline: z.string().nullable(),
  durationMinutes: z.number().nullable(),
  items: z.array(TestSessionItemSchema),
});

export const GetSessionResponseSchema = z.object({
  session: TestSessionDataSchema,
});

export const SyncAnswerResponseSchema = z.object({
  success: z.boolean(),
});

export const HeartbeatResponseSchema = z.object({
  alive: z.boolean(),
});

export type TestSessionData = z.infer<typeof TestSessionDataSchema>;
export type TestQuestion = z.infer<typeof TestQuestionSchema>;
export type ClientAnswer = z.infer<typeof ClientAnswerSchema>;
