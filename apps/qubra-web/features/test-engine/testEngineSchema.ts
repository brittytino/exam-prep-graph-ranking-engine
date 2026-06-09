import { Schema } from "effect";

export const ClientAnswerSchema = Schema.Struct({
  questionId: Schema.String,
  selectedIndex: Schema.NullOr(Schema.Number),
});

export type ClientAnswer = Schema.Schema.Type<typeof ClientAnswerSchema>;

// Weakly typed for now to avoid breaking UI until we have full models
export const TestSessionDataSchema = Schema.Struct({
  status: Schema.String,
  serverDeadline: Schema.optional(Schema.String),
  durationMinutes: Schema.optional(Schema.Number),
  mode: Schema.optional(Schema.String),
  items: Schema.optional(Schema.Array(Schema.Unknown)),
});

export const GetSessionResponseSchema = Schema.Struct({
  session: TestSessionDataSchema,
});

export const SyncAnswerResponseSchema = Schema.Struct({
  success: Schema.Boolean,
});

export const SubmitTestRequestSchema = Schema.Struct({
  sessionId: Schema.String,
  answers: Schema.Array(ClientAnswerSchema),
  elapsedSeconds: Schema.Number,
});

export type SubmitTestRequest = Schema.Schema.Type<typeof SubmitTestRequestSchema>;

export const SubmitTestResponseSchema = Schema.Struct({
  success: Schema.Boolean,
  attemptId: Schema.String,
});
