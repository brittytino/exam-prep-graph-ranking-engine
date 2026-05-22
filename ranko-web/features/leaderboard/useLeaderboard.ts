import { useQuery } from "@tanstack/react-query";
import { Effect } from "effect";
import { leaderboardService } from "./leaderboardService";
import { LeaderboardPeriod } from "./leaderboardSchema";

export function useLeaderboard(examId: string | undefined, period: LeaderboardPeriod = "weekly") {
  const query = useQuery({
    queryKey: ["leaderboard", examId, period],
    queryFn: () => Effect.runPromise(leaderboardService.getLeaderboard(examId as string, period)),
    enabled: !!examId,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
