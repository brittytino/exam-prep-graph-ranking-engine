import { Schema } from "@effect/schema";

// ─── Step 1: Account Info ─────────────────────────────────────────────────────
export const Step1Schema = Schema.Struct({
  fullName:    Schema.String.pipe(Schema.minLength(2), Schema.maxLength(100)),
  username:    Schema.String.pipe(Schema.minLength(3), Schema.maxLength(20), Schema.pattern(/^[a-z0-9_]+$/)),
  email:       Schema.String.pipe(Schema.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)),
  phone:       Schema.optionalWith(Schema.String.pipe(Schema.maxLength(20)), { exact: true }),
  company:     Schema.optionalWith(Schema.String.pipe(Schema.maxLength(100)), { exact: true }),
  role:        Schema.optionalWith(Schema.String.pipe(Schema.maxLength(50)), { exact: true }),
  country:     Schema.optionalWith(Schema.String.pipe(Schema.maxLength(50)), { exact: true }),
  referralCode: Schema.optionalWith(Schema.String.pipe(Schema.maxLength(20)), { exact: true }),
});

// ─── Step 2: Profile Info ─────────────────────────────────────────────────────
export const Step2Schema = Schema.Struct({
  dateOfBirth:   Schema.optionalWith(Schema.String.pipe(Schema.maxLength(20)), { exact: true }),
  gender:        Schema.optionalWith(Schema.String.pipe(Schema.maxLength(30)), { exact: true }),
  education:     Schema.optionalWith(Schema.String.pipe(Schema.maxLength(50)), { exact: true }),
  experience:    Schema.optionalWith(Schema.String.pipe(Schema.maxLength(20)), { exact: true }),
  industry:      Schema.optionalWith(Schema.String.pipe(Schema.maxLength(50)), { exact: true }),
  department:    Schema.optionalWith(Schema.String.pipe(Schema.maxLength(50)), { exact: true }),
  bio:           Schema.optionalWith(Schema.String.pipe(Schema.maxLength(500)), { exact: true }),
  profilePictureUrl: Schema.optionalWith(Schema.String.pipe(Schema.maxLength(1000)), { exact: true }),
});

// ─── Step 3: Preferences ─────────────────────────────────────────────────────
export const Step3Schema = Schema.Struct({
  primaryGoal:     Schema.optionalWith(Schema.String.pipe(Schema.maxLength(50)), { exact: true }),
  usageFrequency:  Schema.optionalWith(Schema.String.pipe(Schema.maxLength(20)), { exact: true }),
  features:        Schema.optionalWith(Schema.Array(Schema.String), { exact: true }),
  contentInterest: Schema.optionalWith(Schema.String.pipe(Schema.maxLength(50)), { exact: true }),
  theme:           Schema.optionalWith(Schema.Literal("light", "dark", "system"), { exact: true }),
  timezone:        Schema.optionalWith(Schema.String.pipe(Schema.maxLength(50)), { exact: true }),
});

// ─── Step 4: Confirmation ────────────────────────────────────────────────────
export const Step4Schema = Schema.Struct({
  confirmed: Schema.Literal(true),
});

export type Step1Type = Schema.Schema.Type<typeof Step1Schema>;
export type Step2Type = Schema.Schema.Type<typeof Step2Schema>;
export type Step3Type = Schema.Schema.Type<typeof Step3Schema>;
