import { useQuery } from "@tanstack/react-query";
import { Effect } from "effect";
import { dashboardService } from "./dashboardService";
import { useAuth } from "../../providers/AuthProvider";

export function useDashboard(examId?: string) {
  const { user } = useAuth();
  
  const query = useQuery({
    queryKey: ["dashboard", examId, user?.id],
    queryFn: () => Effect.runPromise(dashboardService.getDashboardData(examId)),
    enabled: !!user,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
