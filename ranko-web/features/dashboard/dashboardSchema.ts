import { Schema as S } from "effect";

export const ExamSchema = S.Struct({
  id: S.String,
  code: S.String,
  nameTa: S.String,
  nameEn: S.NullOr(S.String),
  sortOrder: S.Number,
  isActive: S.Boolean,
});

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

export const UpcomingTestSchema = S.Struct({
  exam_id: S.String,
  id: S.String,
  title: S.String,
  subtitle: S.NullOr(S.String),
  month: S.String,
  date: S.String,
});

export const ConceptOfDaySchema = S.Struct({
  id: S.String,
  title_en: S.NullOr(S.String),
  title_ta: S.NullOr(S.String),
  subject_en: S.NullOr(S.String),
  subject_ta: S.NullOr(S.String),
});

export const OverallStatsSchema = S.Struct({
  totalTests: S.Number,
  avgScore: S.Number,
  avgAccuracy: S.Number,
});

export const DashboardDataResponseSchema = S.Struct({
  streak: StreakSchema,
  recentAttempts: S.Array(AttemptSchema),
  weakTopics: S.Array(WeakTopicSchema),
  dailySession: S.NullOr(DailySessionSchema),
  upcomingTests: S.Array(UpcomingTestSchema),
  conceptOfDay: S.NullOr(ConceptOfDaySchema),
  overallStats: OverallStatsSchema,
  targetExams: S.Array(ExamSchema),
  onboardingRequired: S.optionalWith(S.Boolean, { exact: true }),
});

export type DashboardDataResponse = S.Schema.Type<typeof DashboardDataResponseSchema>;
