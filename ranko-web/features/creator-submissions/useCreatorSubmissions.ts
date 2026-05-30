import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Effect } from "effect";
import { creatorSubmissionsService } from "./creatorSubmissionsService";

export function useCreatorSubmissions(status?: string) {
  const queryClient = useQueryClient();
  const queryKey = ["admin", "creator-submissions", { status }];

  const { data, isLoading, error, refetch } = useQuery({
    queryKey,
    queryFn: async () => {
      const response = await Effect.runPromise(
        creatorSubmissionsService.listSubmissions(status)
      );
      if (Array.isArray(response)) {
        return response;
      }
      return 'submissions' in response ? response.submissions : [];
    },
  });

  const approveMutation = useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes?: string }) => {
      return await Effect.runPromise(
        creatorSubmissionsService.approveSubmission(id, notes)
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "creator-submissions"] });
    },
    onError: (err) => {
      console.error("Failed to approve submission", err);
      console.warn("Failed to approve submission");
    },
  });

  const approveSubmission = (id: string, notes?: string) => {
    approveMutation.mutate({ id, notes });
  };

  return {
    submissions: data || [],
    isLoading,
    error,
    fetchSubmissions: refetch,
    approveSubmission,
    isApproving: approveMutation.isPending,
  };
}
