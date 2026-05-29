import { Schema } from "@effect/schema";

// ─── Step 1: Account Info ─────────────────────────────────────────────────────
export const Step1Schema = Schema.Struct({
  fullName:    Schema.String.pipe(Schema.minLength(2), Schema.maxLength(100)),
  username:    Schema.String.pipe(Schema.minLength(3), Schema.maxLength(20), Schema.pattern(/^[a-z0-9_]+$/)),
  phone:       Schema.optionalWith(Schema.String.pipe(Schema.maxLength(20)), { exact: true }),
  referralCode: Schema.optionalWith(Schema.String.pipe(Schema.maxLength(20)), { exact: true }),
});

// ─── Step 2: Profile Info ─────────────────────────────────────────────────────
export const Step2Schema = Schema.Struct({
  targetExamIds: Schema.optionalWith(Schema.Array(Schema.String), { exact: true }),
  district:      Schema.optionalWith(Schema.String.pipe(Schema.maxLength(100)), { exact: true }),
  educationLevel: Schema.optionalWith(Schema.String.pipe(Schema.maxLength(50)), { exact: true }),
  profilePictureUrl: Schema.optionalWith(Schema.String.pipe(Schema.maxLength(1000)), { exact: true }),
});

// ─── Step 3: Preferences ─────────────────────────────────────────────────────
export const Step3Schema = Schema.Struct({
  dailyGoalMinutes:  Schema.optionalWith(Schema.Number, { exact: true }),
  preferredLanguage: Schema.optionalWith(Schema.Literal("ta", "en", "bilingual"), { exact: true }),
});

// ─── Step 4: Confirmation ────────────────────────────────────────────────────
export const Step4Schema = Schema.Struct({
  confirmed: Schema.Literal(true),
});

export type Step1Type = Schema.Schema.Type<typeof Step1Schema>;
export type Step2Type = Schema.Schema.Type<typeof Step2Schema>;
export type Step3Type = Schema.Schema.Type<typeof Step3Schema>;
