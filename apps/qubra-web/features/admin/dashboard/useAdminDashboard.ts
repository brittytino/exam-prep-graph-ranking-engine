import { useQuery } from "@tanstack/react-query";
import { Effect } from "effect";
import { adminDashboardService } from "./adminDashboardService";

export function useAdminDashboard() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "dashboard", "stats"],
    queryFn: async () => {
      return await Effect.runPromise(adminDashboardService.getSystemStats());
    },
    staleTime: 60 * 1000, // 1 minute
    refetchInterval: 5 * 60 * 1000, // 5 minutes
    retry: 3,
  });

  return {
    stats: data || null,
    isLoading,
    error,
  };
}
