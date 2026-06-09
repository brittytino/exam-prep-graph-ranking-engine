import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { materialsApi } from "@/lib/api/materials";
import { Effect } from "effect";

export function useMaterialInteractions(materialId: string) {
  const queryClient = useQueryClient();
  const queryKey = ["material", "interactions", materialId];

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      const res = await materialsApi.getInteractions(materialId);
      // If unauthorized, return default
      if (res && typeof res === 'object' && 'error' in res) return { isBookmarked: false, progress: null };
      return res as {
        isBookmarked: boolean;
        progress: {
          lastPageRead: number;
          totalPages: number | null;
          completed: boolean;
        } | null;
      };
    },
    retry: false,
  });

  const toggleBookmarkMutation = useMutation({
    mutationFn: () => materialsApi.toggleBookmark(materialId),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey });
      const previousData = queryClient.getQueryData(queryKey);
      queryClient.setQueryData(queryKey, (old: any) => ({
        ...old,
        isBookmarked: !old?.isBookmarked,
      }));
      return { previousData };
    },
    onError: (err, newTodo, context) => {
      queryClient.setQueryData(queryKey, context?.previousData);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  const updateProgressMutation = useMutation({
    mutationFn: (payload: { lastPageRead: number; totalPages?: number; completed?: boolean }) =>
      materialsApi.updateProgress(materialId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    toggleBookmark: () => toggleBookmarkMutation.mutate(),
    isTogglingBookmark: toggleBookmarkMutation.isPending,
    updateProgress: (payload: { lastPageRead: number; totalPages?: number; completed?: boolean }) => updateProgressMutation.mutate(payload),
  };
}
