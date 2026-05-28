import { z } from "zod";
import { Schema } from "@effect/schema";

export const DashboardStreakRowSchema = z.object({
  current_streak: z.number(),
  best_streak: z.number(),
  last_active_date: z.union([z.date(), z.string(), z.null()]),
});

export const DashboardAttemptRowSchema = z.object({
  id: z.string().uuid(),
  score: z.number(),
  max_score: z.number(),
  accuracy: z.number(),
  created_at: z.union([z.date(), z.string()]),
});

export const DashboardWeakTopicRowSchema = z.object({
  id: z.string().uuid(),
  name_ta: z.string(),
  name_en: z.string().nullable(),
  accuracy: z.number(),
  attempt_count: z.number(),
});

export const DashboardDailySessionRowSchema = z.object({
  id: z.string().uuid(),
  test_session_id: z.string().uuid().nullable(),
  concept_material_id: z.string().uuid().nullable(),
  streak_after_session: z.number().nullable(),
});

export const UpcomingTestRowSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  subtitle: z.string(),
  month: z.string(),
  date: z.string(),
  exam_id: z.string().uuid(),
});

export const ConceptOfDayRowSchema = z.object({
  id: z.string().uuid(),
  title_en: z.string().nullable(),
  title_ta: z.string(),
  subject_en: z.string().nullable(),
  subject_ta: z.string(),
});

export const DashboardResponseSchema = z.object({
  streak: DashboardStreakRowSchema,
  recentAttempts: z.array(DashboardAttemptRowSchema),
  weakTopics: z.array(DashboardWeakTopicRowSchema),
  dailySession: DashboardDailySessionRowSchema.nullable(),
  upcomingTests: z.array(UpcomingTestRowSchema),
  conceptOfDay: ConceptOfDayRowSchema.nullable(),
  targetExams: z.array(z.unknown()), // Re-export from academic later
});
