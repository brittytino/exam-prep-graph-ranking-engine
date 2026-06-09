import { useQuery } from "@tanstack/react-query";

export function useAdminScheduleReports() {
  const query = useQuery({
    queryKey: ["admin", "schedule-reports"],
    queryFn: async () => {
      const res = await fetch("/api/admin/schedule-reports");
      const json = await res.json();
      return json.data || [];
    },
  });

  return {
    data: query.data || [],
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
