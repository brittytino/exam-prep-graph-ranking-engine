import { Schema as S } from "effect";

export const Step1Schema = S.Struct({
  username: S.String,
  fullName: S.String,
  phone: S.optionalWith(S.String, { exact: true }),
  referralCode: S.optionalWith(S.String, { exact: true }),
});

export const Step2Schema = S.Struct({
  locale: S.Literal("ta-IN", "en-IN"),
  targetExamIds: S.Array(S.String),
});

export const Step3Schema = S.Struct({
  dailyGoalMinutes: S.Number,
  weakSubjectIds: S.Array(S.String),
  preferredStudyTime: S.optionalWith(S.Literal("morning", "afternoon", "evening", "night"), { exact: true }),
});

export const Step4Schema = S.Struct({
  confirmed: S.Literal(true),
});

export const OnboardingProgressResponseSchema = S.Struct({
  step: S.Number,
  completed: S.Boolean,
});

export const SuccessResponseSchema = S.Struct({
  success: S.Boolean,
});
