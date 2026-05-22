import { Effect } from "effect";
import { request } from "../../lib/effect/ApiClient";
import { AdminAnalyticsResponseSchema } from "./adminAnalyticsSchema";

export const adminAnalyticsService = {
  getStats: () => {
    return request(
      `/api/admin/stats`,
      AdminAnalyticsResponseSchema,
      { method: "GET" }
    ).pipe(
      Effect.catchAll(() => Effect.succeed({
        totalTests: 0,
        totalUsers: 0,
        totalAttempts: 0,
        averageScore: 0,
        completionRate: 0,
        topScore: 0,
        attemptsData: [],
        scoreDistributionData: [],
        engagementData: [],
        categories: [],
        topTests: [],
      }))
    );
  },
};
