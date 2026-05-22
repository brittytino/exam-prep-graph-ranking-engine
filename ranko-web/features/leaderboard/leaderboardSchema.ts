import { Schema as S } from "effect";

export const LeaderboardPeriodSchema = S.Literal("daily", "weekly", "monthly", "all_time");

export const LeaderboardEntrySchema = S.Struct({
  rank: S.Number,
  userId: S.String,
  displayName: S.NullOr(S.String),
  avatarUrl: S.NullOr(S.String),
  score: S.Number,
  isVisible: S.Boolean,
});

export const LeaderboardResponseSchema = S.Struct({
  examId: S.String,
  period: LeaderboardPeriodSchema,
  entries: S.Array(LeaderboardEntrySchema),
  myRank: S.optionalWith(S.Number, { exact: true }),
  total: S.Number,
});

export type LeaderboardEntry = S.Schema.Type<typeof LeaderboardEntrySchema>;
export type LeaderboardResponse = S.Schema.Type<typeof LeaderboardResponseSchema>;
export type LeaderboardPeriod = S.Schema.Type<typeof LeaderboardPeriodSchema>;
