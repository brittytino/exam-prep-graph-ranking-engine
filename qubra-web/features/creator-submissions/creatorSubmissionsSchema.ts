import { Schema } from "effect";

export const ListSubmissionsResponseSchema = Schema.Union(
  Schema.Struct({ submissions: Schema.Array(Schema.Unknown) }),
  Schema.Array(Schema.Unknown)
);

export const ApproveSubmissionResponseSchema = Schema.Struct({
  success: Schema.Boolean,
  message: Schema.optional(Schema.String),
});
