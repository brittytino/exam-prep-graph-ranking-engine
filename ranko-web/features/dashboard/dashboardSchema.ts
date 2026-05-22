import { Schema as S } from "effect";
import { ExamSchema } from "../admin/exams/adminExamsSchema";

export const StreakSchema = S.Struct({
  current_streak: S.Number,
  best_streak: S.Number,
  last_active_date: S.NullOr(S.Union(S.String, S.Date)),
});

export const AttemptSchema = S.Struct({
  id: S.String,
  score: S.Number,
  max_score: S.Number,
  accuracy: S.Number,
  created_at: S.Union(S.String, S.Date),
});

export const WeakTopicSchema = S.Struct({
  id: S.String,
  name_ta: S.String,
  name_en: S.NullOr(S.String),
  accuracy: S.Number,
  attempt_count: S.Number,
});

export const DailySessionSchema = S.Struct({
  id: S.String,
  test_session_id: S.NullOr(S.String),
  concept_material_id: S.NullOr(S.String),
  streak_after_session: S.NullOr(S.Number),
});

export const DashboardDataResponseSchema = S.Struct({
  streak: StreakSchema,
  recentAttempts: S.Array(AttemptSchema),
  weakTopics: S.Array(WeakTopicSchema),
  dailySession: S.NullOr(DailySessionSchema),
  targetExams: S.Array(ExamSchema),
  onboardingRequired: S.optionalWith(S.Boolean, { exact: true }),
});

export type DashboardDataResponse = S.Schema.Type<typeof DashboardDataResponseSchema>;
