import { Schema } from "@effect/schema";

export const RequestOtpSchema = Schema.Struct({
  email: Schema.String.pipe(Schema.lowercased())
});

export const VerifyOtpSchema = Schema.Struct({
  email: Schema.String.pipe(Schema.lowercased()),
  otp: Schema.String,
  targetExamIds: Schema.optional(Schema.Array(Schema.String)),
  fingerprint: Schema.optional(Schema.String)
});

export const GoogleLoginSchema = Schema.Struct({
  idToken: Schema.String,
  targetExamIds: Schema.optional(Schema.Array(Schema.String))
});

export const SessionPayloadSchema = Schema.Struct({
  sub: Schema.String,
  email: Schema.String,
  role: Schema.Union(Schema.Literal("student"), Schema.Literal("creator"), Schema.Literal("admin")),
  jti: Schema.String
});

export type RequestOtpDto = Schema.Schema.Type<typeof RequestOtpSchema>;
export type VerifyOtpDto = Schema.Schema.Type<typeof VerifyOtpSchema>;
export type GoogleLoginDto = Schema.Schema.Type<typeof GoogleLoginSchema>;
export type SessionPayloadDto = Schema.Schema.Type<typeof SessionPayloadSchema>;
