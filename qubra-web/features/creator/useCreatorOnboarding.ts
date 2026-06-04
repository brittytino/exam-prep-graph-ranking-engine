import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { creatorApi } from "@/lib/api/creator";
import { useRouter } from "next/navigation";

export function useCreatorOnboarding() {
  const queryClient = useQueryClient();
  const router = useRouter();

  const query = useQuery({
    queryKey: ["creator", "status"],
    queryFn: () => creatorApi.getStatus(),
  });

  const applyMutation = useMutation({
    mutationFn: (bio: string) => creatorApi.apply({ bio }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["creator", "status"] });
      router.push("/creator");
    },
    onError: (err) => {
      console.error("Failed to apply as creator", err);
      console.warn("Failed to apply as creator");
    },
  });

  return {
    status: query.data?.creator?.status || null,
    creator: query.data?.creator,
    isLoading: query.isLoading,
    applyAsCreator: (bio: string) => applyMutation.mutate(bio),
    isApplying: applyMutation.isPending,
  };
}
