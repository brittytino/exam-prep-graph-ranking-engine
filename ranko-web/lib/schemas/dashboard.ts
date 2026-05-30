import { z } from "zod";
import { ExamSchema } from "./academic";

export const StreakSchema = z.object({
  current_streak: z.number(),
  best_streak: z.number(),
  last_active_date: z.union([z.string(), z.date()]).nullable(),
});

export const AttemptSchema = z.object({
  id: z.string().uuid(),
  score: z.number(),
  max_score: z.number(),
  accuracy: z.number(),
  created_at: z.union([z.string(), z.date()]),
});

export const WeakTopicSchema = z.object({
  id: z.string().uuid(),
  name_ta: z.string(),
  name_en: z.string().nullable(),
  accuracy: z.number(),
  attempt_count: z.number(),
});

export const DailySessionSchema = z.object({
  id: z.string().uuid(),
  test_session_id: z.string().uuid().nullable(),
  concept_material_id: z.string().uuid().nullable(),
  streak_after_session: z.number().nullable(),
});

export const UpcomingTestSchema = z.object({
  exam_id: z.string().uuid(),
  id: z.string().uuid(),
  title: z.string(),
  subtitle: z.string().nullable(),
  month: z.string(),
  date: z.string(),
});

export const ConceptOfDaySchema = z.object({
  id: z.string().uuid(),
  title_en: z.string().nullable(),
  title_ta: z.string().nullable(),
  subject_en: z.string().nullable(),
  subject_ta: z.string().nullable(),
});

export const OverallStatsSchema = z.object({
  totalTests: z.number(),
  avgScore: z.number(),
  avgAccuracy: z.number(),
});

export const DashboardDataResponseSchema = z.object({
  streak: StreakSchema,
  recentAttempts: z.array(AttemptSchema),
  weakTopics: z.array(WeakTopicSchema),
  dailySession: DailySessionSchema.nullable(),
  upcomingTests: z.array(UpcomingTestSchema),
  conceptOfDay: ConceptOfDaySchema.nullable(),
  overallStats: OverallStatsSchema,
  targetExams: z.array(ExamSchema),
  onboardingRequired: z.boolean().optional(),
});

export type DashboardData = z.infer<typeof DashboardDataResponseSchema>;
