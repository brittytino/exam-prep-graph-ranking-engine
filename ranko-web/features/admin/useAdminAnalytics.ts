import { useQuery } from "@tanstack/react-query";
import { Effect } from "effect";
import { adminAnalyticsService } from "./adminAnalyticsService";

export function useAdminAnalytics() {
  const query = useQuery({
    queryKey: ["admin", "analytics"],
    queryFn: () => Effect.runPromise(adminAnalyticsService.getStats()),
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
