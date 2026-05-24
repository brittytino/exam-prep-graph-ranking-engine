import { Schema } from "effect";

export const RoleSchema = Schema.Literal("student", "creator", "admin");
export type Role = Schema.Schema.Type<typeof RoleSchema>;

export const UserSchema = Schema.Struct({
  id: Schema.String,
  email: Schema.String,
  fullName: Schema.NullOr(Schema.String),
  username: Schema.NullOr(Schema.String),
  phone: Schema.NullOr(Schema.String),
  role: RoleSchema,
  locale: Schema.NullOr(Schema.String),
  profilePictureUrl: Schema.NullOr(Schema.String),
  onboardingCompleted: Schema.Boolean,
  dailyGoalMinutes: Schema.NullOr(Schema.Number),
  streak: Schema.Unknown,
  targetExams: Schema.Unknown,
  walletBalance: Schema.Number,
  unreadNotificationCount: Schema.Number,
  createdAt: Schema.Unknown,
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
