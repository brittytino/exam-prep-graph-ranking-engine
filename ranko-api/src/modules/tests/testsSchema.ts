import { Schema } from "@effect/schema";

export const TestModeSchema = Schema.Union(
  Schema.Literal("daily"),
  Schema.Literal("practice"),
  Schema.Literal("mock")
);

export const TestLanguageSchema = Schema.Union(
  Schema.Literal("ta"),
  Schema.Literal("en"),
  Schema.Literal("bilingual")
);

export const GenerateTestSessionSchema = Schema.Struct({
  mode: TestModeSchema,
  examId: Schema.String.pipe(Schema.nonEmptyString()),
  language: TestLanguageSchema,
  count: Schema.Number.pipe(Schema.int(), Schema.positive()),
  topicIds: Schema.optional(Schema.Array(Schema.String)),
  durationMinutes: Schema.optional(Schema.Number.pipe(Schema.int(), Schema.positive())),
});

export type GenerateTestSessionType = Schema.Schema.Type<typeof GenerateTestSessionSchema>;

export const SyncAnswerSchema = Schema.Struct({
  questionId: Schema.String.pipe(Schema.nonEmptyString()),
  selectedIndex: Schema.NullOr(Schema.Number.pipe(Schema.int(), Schema.greaterThanOrEqualTo(0))),
});

export const ClientAnswerSchema = Schema.Struct({
  questionId: Schema.String.pipe(Schema.nonEmptyString()),
  selectedIndex: Schema.NullOr(Schema.Number.pipe(Schema.int(), Schema.greaterThanOrEqualTo(0))),
});

export const SubmitTestSchema = Schema.Struct({
  sessionId: Schema.String.pipe(Schema.nonEmptyString()),
  answers: Schema.Array(ClientAnswerSchema),
  elapsedSeconds: Schema.optionalWith(Schema.Number, { default: () => 0 }),
});
