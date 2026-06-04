import { useQuery } from "@tanstack/react-query";
import { Effect } from "effect";
import { adminQuestionsService } from "./adminQuestionsService";

export function useAdminQuestions(examId?: string, topicId?: string) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["admin", "questions", { examId, topicId }],
    queryFn: async () => {
      const response = await Effect.runPromise(
        adminQuestionsService.listQuestions(examId, topicId)
      );
      if (Array.isArray(response)) {
        return response;
      }
      return 'questions' in response ? response.questions : [];
    },
  });

  return {
    questions: data || [],
    isLoading,
    error,
    fetchQuestions: refetch,
  };
}
