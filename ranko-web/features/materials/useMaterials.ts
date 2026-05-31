import { useQuery } from "@tanstack/react-query";
import { Effect } from "effect";
import { materialsService } from "./materialsService";
import { useAuth } from "../../providers/AuthProvider";

export function useMaterials(params?: { examId?: string; topicId?: string; kind?: string; page?: number; limit?: number; isPremium?: string }) {
  const { user } = useAuth();
  
  const query = useQuery({
    queryKey: ["materials", params],
    queryFn: () => Effect.runPromise(materialsService.listMaterials(params)),
    enabled: !!user,
  });

  return {
    materials: query.data?.data || [],
    total: query.data?.total || 0,
    totalPages: query.data?.totalPages || 0,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
