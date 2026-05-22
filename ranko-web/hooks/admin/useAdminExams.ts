import { useState, useEffect, useCallback } from "react";
import { adminApi } from "../../lib/api/admin";

export function useAdminExams() {
  const [exams, setExams] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchExams = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await adminApi.listExams();
      setExams(data.exams || data || []);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExams();
  }, [fetchExams]);

  return { exams, isLoading, error, fetchExams };
}
