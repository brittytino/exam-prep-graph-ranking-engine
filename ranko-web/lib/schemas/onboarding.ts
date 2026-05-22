import { z } from "zod";

export const Step1Schema = z.object({
  username: z.string().min(3).max(20).regex(/^[a-z0-9_]+$/),
  fullName: z.string().min(2).max(100),
  phone: z.string().regex(/^\+?[1-9]\d{9,14}$/).optional(),
  referralCode: z.string().max(20).optional(),
});

export const Step2Schema = z.object({
  locale: z.enum(["ta-IN", "en-IN"]),
  targetExamIds: z.array(z.string().uuid()).min(1).max(5),
});

export const Step3Schema = z.object({
  dailyGoalMinutes: z.number().int().min(15).max(480),
  weakSubjectIds: z.array(z.string().uuid()).default([]),
  preferredStudyTime: z.enum(["morning", "afternoon", "evening", "night"]).optional(),
});

export const Step4Schema = z.object({
  confirmed: z.literal(true),
});

export const OnboardingProgressResponseSchema = z.object({
  step: z.number(),
  completed: z.boolean(),
  // Add other payload fields if necessary
});
