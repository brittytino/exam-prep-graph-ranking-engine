import { useQuery } from "@tanstack/react-query";
import { Effect } from "effect";
import { adminReportsService } from "./adminReportsService";

export function useAdminReports() {
  const query = useQuery({
    queryKey: ["admin", "reports"],
    queryFn: () => Effect.runPromise(adminReportsService.getReports()),
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
