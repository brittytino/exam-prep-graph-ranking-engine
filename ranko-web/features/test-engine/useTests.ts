import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { testsApi } from "@/lib/api/tests";
import { GenerateTestRequestSchema } from "@/lib/schemas/tests";
import { z } from "zod";
import { useRouter } from "next/navigation";

export function useTests() {
  const queryClient = useQueryClient();
  const router = useRouter();

  const availableTestsQuery = useQuery({
    queryKey: ["tests", "available"],
    queryFn: async () => {
      const data = await testsApi.getAvailableTests();
      return data as {
        testStats: any[];
        testList: any[];
        userActivity: any;
      };
    },
  });

  const generateTestMutation = useMutation({
    mutationFn: async (params: z.infer<typeof GenerateTestRequestSchema>) => {
      return testsApi.generateSession(params);
    },
    onSuccess: (data) => {
      router.push(`/user/tests/${data.sessionId}`);
    },
  });

  return {
    availableTestsQuery,
    generateTestMutation,
  };
}
