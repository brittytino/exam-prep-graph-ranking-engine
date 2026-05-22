import { Effect } from "effect";
import { request } from "../../lib/effect/ApiClient";
import { LeaderboardResponseSchema, LeaderboardPeriod } from "./leaderboardSchema";

export const leaderboardService = {
  getLeaderboard: (examId: string, period: LeaderboardPeriod = "weekly", limit: number = 50) => {
    const params = new URLSearchParams({ period, limit: limit.toString() });
    return request(
      `/api/leaderboard/${examId}?${params.toString()}`,
      LeaderboardResponseSchema,
      { method: "GET" }
    );
  },
};
