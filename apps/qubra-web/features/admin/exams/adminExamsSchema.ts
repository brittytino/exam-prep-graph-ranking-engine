import { Schema } from "effect";

export const ExamSchema = Schema.Struct({
  id: Schema.String,
  code: Schema.String,
  nameTa: Schema.String,
  nameEn: Schema.String,
  sortOrder: Schema.Number,
});

export const SafeExamSchema = Schema.Struct({
  id: Schema.optional(Schema.String),
  code: Schema.optional(Schema.String),
  nameTa: Schema.optional(Schema.String),
  nameEn: Schema.optional(Schema.String),
});

export const ListExamsResponseSchema = Schema.Union(
  Schema.Struct({ exams: Schema.Array(Schema.Unknown) }),
  Schema.Array(Schema.Unknown)
);
