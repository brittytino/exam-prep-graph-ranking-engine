import { useState, useEffect, useCallback } from "react";
import { leaderboardApi } from "../../lib/api/leaderboard";
import { LeaderboardResponse, LeaderboardPeriodSchema } from "../../lib/schemas/leaderboard";
import { z } from "zod";

type Period = z.infer<typeof LeaderboardPeriodSchema>;

export function useLeaderboard(examId: string | undefined, period: Period = "weekly") {
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchLeaderboard = useCallback(async () => {
    if (!examId) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await leaderboardApi.getLeaderboard(examId, period);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setIsLoading(false);
    }
  }, [examId, period]);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  return { data, isLoading, error, refetch: fetchLeaderboard };
}
