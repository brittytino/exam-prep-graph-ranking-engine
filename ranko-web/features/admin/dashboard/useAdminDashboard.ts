import { useQuery } from "@tanstack/react-query";
import { Effect } from "effect";
import { adminDashboardService } from "./adminDashboardService";

export function useAdminDashboard() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "dashboard", "stats"],
    queryFn: async () => {
      return await Effect.runPromise(adminDashboardService.getSystemStats());
    },
  });

  return {
    stats: data || null,
    isLoading,
    error,
  };
}
