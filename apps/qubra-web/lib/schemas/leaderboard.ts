import { z } from "zod";

export const LeaderboardPeriodSchema = z.enum(["daily", "weekly", "monthly", "all_time"]);

export const LeaderboardEntrySchema = z.object({
  rank: z.number(),
  userId: z.string(),
  displayName: z.string().nullable(),
  avatarUrl: z.string().nullable(),
  score: z.number(),
  isVisible: z.boolean(),
});

export const LeaderboardResponseSchema = z.object({
  examId: z.string(),
  period: LeaderboardPeriodSchema,
  entries: z.array(LeaderboardEntrySchema),
  myRank: z.number().optional(),
  total: z.number(),
});

export type LeaderboardEntry = z.infer<typeof LeaderboardEntrySchema>;
export type LeaderboardResponse = z.infer<typeof LeaderboardResponseSchema>;
