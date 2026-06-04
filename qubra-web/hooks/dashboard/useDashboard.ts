import { useState, useEffect, useCallback } from "react";
import { dashboardApi } from "../../lib/api/dashboard";
import { DashboardData } from "../../lib/schemas/dashboard";
import { useAuth } from "../auth/useAuth";

export function useDashboard(examId?: string) {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchDashboard = useCallback(async () => {
    if (!user) return; // Wait for auth
    setIsLoading(true);
    setError(null);
    try {
      const res = await dashboardApi.getDashboardData(examId);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setIsLoading(false);
    }
  }, [user, examId]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return { data, isLoading, error, refetch: fetchDashboard };
}
