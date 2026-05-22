import { z } from "zod";

export const ExamSchema = z.object({
  id: z.string().uuid(),
  code: z.string(),
  nameTa: z.string(),
  nameEn: z.string().nullable(),
  sortOrder: z.number(),
  isActive: z.boolean(),
});

export type Exam = z.infer<typeof ExamSchema>;

export const ListExamsResponseSchema = z.object({
  exams: z.array(ExamSchema),
});
