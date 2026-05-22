import { Schema as S } from "effect";

export const AnalyticsDataPointSchema = S.Struct({
  name: S.String,
  attempts: S.Number,
  completed: S.Number,
  progress: S.Number,
  failed: S.Number
});

export const AdminAnalyticsResponseSchema = S.Struct({
  totalTests: S.Number,
  totalUsers: S.Number,
  totalAttempts: S.Number,
  averageScore: S.Number,
  completionRate: S.Number,
  topScore: S.Number,
  attemptsData: S.Array(AnalyticsDataPointSchema),
  scoreDistributionData: S.Array(S.Struct({ name: S.String, value: S.Number })),
  engagementData: S.Array(S.Struct({ name: S.String, value: S.Number, color: S.String })),
  categories: S.Array(S.Struct({ name: S.String, score: S.String, attempts: S.String, color: S.String })),
  topTests: S.Array(S.Struct({ name: S.String, attempts: S.String, score: S.String, completion: S.String, color: S.String })),
});

export type AdminAnalyticsResponse = S.Schema.Type<typeof AdminAnalyticsResponseSchema>;
