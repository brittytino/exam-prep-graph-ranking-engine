import { useQuery } from "@tanstack/react-query";
import { creatorApi } from "@/lib/api/creator";

export function useCreatorAnalytics() {
  const queryKey = ["creator", "earnings"];

  const query = useQuery({
    queryKey,
    queryFn: () => creatorApi.getEarnings(),
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    refetch: query.refetch,
  };
}
