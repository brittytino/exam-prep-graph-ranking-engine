import { Schema } from "effect";

export const RoleSchema = Schema.Literal("user", "creator", "admin");
export type Role = Schema.Schema.Type<typeof RoleSchema>;

export const UserSchema = Schema.Struct({
  id: Schema.String, // We could use Schema.UUID but let's stick to simple string if backend varies
  email: Schema.String,
  fullName: Schema.NullOr(Schema.String),
  profilePictureUrl: Schema.NullOr(Schema.String),
  phoneNumber: Schema.NullOr(Schema.String),
  role: RoleSchema,
  isEmailVerified: Schema.Boolean,
  onboardingStep: Schema.Number,
  createdAt: Schema.String,
});
export type User = Schema.Schema.Type<typeof UserSchema>;

export const LoginRequestSchema = Schema.Struct({
  email: Schema.String,
});

export const LoginResponseSchema = Schema.Struct({
  message: Schema.String,
  success: Schema.Boolean,
});

export const VerifyOtpRequestSchema = Schema.Struct({
  email: Schema.String,
  otp: Schema.String,
});

export const AuthSuccessResponseSchema = Schema.Struct({
  user: UserSchema,
});

export const MeResponseSchema = Schema.Struct({
  user: UserSchema,
});

export const LogoutResponseSchema = Schema.Struct({
  success: Schema.Boolean,
});
