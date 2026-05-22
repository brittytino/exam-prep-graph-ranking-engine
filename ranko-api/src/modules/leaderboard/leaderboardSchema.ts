import { Schema } from "@effect/schema";

// ─── Period Enum ──────────────────────────────────────────────────────────────
export const LeaderboardPeriodSchema = Schema.Union(
  Schema.Literal("daily"),
  Schema.Literal("weekly"),
  Schema.Literal("monthly"),
  Schema.Literal("all_time")
);

export type LeaderboardPeriod = Schema.Schema.Type<typeof LeaderboardPeriodSchema>;

// ─── Query DTOs ───────────────────────────────────────────────────────────────
export const GetLeaderboardQuerySchema = Schema.Struct({
  examId: Schema.String.pipe(Schema.nonEmptyString()),
  period: Schema.optionalWith(LeaderboardPeriodSchema, { default: () => "weekly" as const }),
  limit: Schema.optionalWith(Schema.Number.pipe(Schema.int(), Schema.between(1, 100)), { default: () => 50 }),
  userId: Schema.optional(Schema.String), // for "my rank" look-up
});

export type GetLeaderboardQueryDto = Schema.Schema.Type<typeof GetLeaderboardQuerySchema>;

// ─── Domain Entity ────────────────────────────────────────────────────────────
export const LeaderboardEntrySchema = Schema.Struct({
  rank: Schema.Number,
  userId: Schema.String,
  displayName: Schema.NullOr(Schema.String),
  avatarUrl: Schema.NullOr(Schema.String),
  score: Schema.Number,
  isVisible: Schema.Boolean,
});

export type LeaderboardEntryDto = Schema.Schema.Type<typeof LeaderboardEntrySchema>;

// ─── Response ─────────────────────────────────────────────────────────────────
export const LeaderboardResponseSchema = Schema.Struct({
  examId: Schema.String,
  period: LeaderboardPeriodSchema,
  entries: Schema.Array(LeaderboardEntrySchema),
  myRank: Schema.optional(Schema.Number),
  total: Schema.Number,
});

export type LeaderboardResponseDto = Schema.Schema.Type<typeof LeaderboardResponseSchema>;

// ─── Snapshot Topic JSON ──────────────────────────────────────────────────────
export const SnapshotTopUserSchema = Schema.Struct({
  rank: Schema.Number,
  userId: Schema.String,
  displayName: Schema.NullOr(Schema.String),
  avatarUrl: Schema.NullOr(Schema.String),
  score: Schema.Number,
});

export type SnapshotTopUser = Schema.Schema.Type<typeof SnapshotTopUserSchema>;

export const SnapshotTopUsersSchema = Schema.Array(SnapshotTopUserSchema);
