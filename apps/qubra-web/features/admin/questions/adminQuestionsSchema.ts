import { Schema } from "effect";

export const ListQuestionsResponseSchema = Schema.Union(
  Schema.Struct({ questions: Schema.Array(Schema.Unknown) }),
  Schema.Array(Schema.Unknown)
);
