import { Schema } from "@effect/schema";

export const Step1Schema = Schema.Struct({
  username: Schema.String.pipe(Schema.minLength(3), Schema.maxLength(20), Schema.pattern(/^[a-z0-9_]+$/)),
  fullName: Schema.String.pipe(Schema.minLength(2), Schema.maxLength(100)),
  phone: Schema.optionalWith(Schema.String.pipe(Schema.pattern(/^\+?[1-9]\d{9,14}$/)), { exact: true }),
  referralCode: Schema.optionalWith(Schema.String.pipe(Schema.maxLength(20)), { exact: true }),
});

export const Step2Schema = Schema.Struct({
  locale: Schema.Literal("ta-IN", "en-IN"),
  targetExamIds: Schema.Array(Schema.UUID).pipe(Schema.minItems(1), Schema.maxItems(5)),
});

export const Step3Schema = Schema.Struct({
  dailyGoalMinutes: Schema.Number.pipe(Schema.int(), Schema.between(15, 480)),
  weakSubjectIds: Schema.optionalWith(Schema.Array(Schema.UUID), { exact: true, default: () => [] }),
  preferredStudyTime: Schema.optionalWith(Schema.Literal("morning", "afternoon", "evening", "night"), { exact: true }),
});

export const Step4Schema = Schema.Struct({
  confirmed: Schema.Literal(true),
});

export type Step1Type = Schema.Schema.Type<typeof Step1Schema>;
export type Step2Type = Schema.Schema.Type<typeof Step2Schema>;
export type Step3Type = Schema.Schema.Type<typeof Step3Schema>;
