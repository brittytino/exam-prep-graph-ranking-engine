import { useQuery } from "@tanstack/react-query";
import { Effect } from "effect";
import { adminExamsService } from "./adminExamsService";

export function useAdminExams() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["admin", "exams"],
    queryFn: async () => {
      const response = await Effect.runPromise(adminExamsService.listExams());
      if (Array.isArray(response)) {
        return response;
      }
      return 'exams' in response ? response.exams : [];
    },
  });

  return {
    exams: data || [],
    isLoading,
    error,
    fetchExams: refetch,
  };
}
