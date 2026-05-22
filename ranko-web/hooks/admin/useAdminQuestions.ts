import { useState, useEffect, useCallback } from "react";
import { adminApi } from "../../lib/api/admin";

export function useAdminQuestions(examId?: string, topicId?: string) {
  const [questions, setQuestions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchQuestions = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await adminApi.listQuestions(examId, topicId);
      setQuestions(data.questions || data || []);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setIsLoading(false);
    }
  }, [examId, topicId]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  return { questions, isLoading, error, fetchQuestions };
}
