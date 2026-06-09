import { fetchApi } from "./client";
import { LeaderboardResponseSchema, LeaderboardPeriodSchema } from "../schemas/leaderboard";
import { z } from "zod";

export const leaderboardApi = {
  getLeaderboard: async (examId: string, period: z.infer<typeof LeaderboardPeriodSchema> = "weekly", limit: number = 50) => {
    const params = new URLSearchParams({ period, limit: limit.toString() });
    return fetchApi(`/api/leaderboard/${examId}?${params.toString()}`, LeaderboardResponseSchema, {
      method: "GET",
    });
  },
};
