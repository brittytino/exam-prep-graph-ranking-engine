import { useState, useEffect, useCallback } from "react";
import { adminApi } from "../../lib/api/admin";

export function useCreatorSubmissions(status?: string) {
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchSubmissions = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await adminApi.listCreatorSubmissions(status);
      setSubmissions(data.submissions || data || []);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setIsLoading(false);
    }
  }, [status]);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const approveSubmission = async (id: string, notes?: string) => {
    try {
      await adminApi.approveCreatorSubmission(id, notes);
      await fetchSubmissions();
    } catch (err) {
      alert("Failed to approve");
    }
  };

  return { submissions, isLoading, error, fetchSubmissions, approveSubmission };
}
