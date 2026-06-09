import { Schema as S } from "effect";
import { ExamSchema } from "../admin/exams/adminExamsSchema";

export const ListExamsResponseSchema = S.Struct({
  exams: S.Array(ExamSchema),
});

export const UserTargetExamsResponseSchema = S.Struct({
  exams: S.Array(ExamSchema),
});

export const AcademicGraphResponseSchema = S.Unknown;
