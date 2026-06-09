import { useState, useEffect, useCallback } from "react";
import { materialsApi } from "../../lib/api/materials";
import { Material } from "../../lib/schemas/materials";

interface UseMaterialsParams {
  examId?: string;
  topicId?: string;
  kind?: string;
  page?: number;
  limit?: number;
  isPremium?: boolean;
}

export function useMaterials(params?: UseMaterialsParams) {
  const [data, setData] = useState<Material[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // We memoize params to prevent infinite loop. In a real app with SWR/React Query this is easier.
  const serializedParams = JSON.stringify(params);

  const fetchMaterials = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const parsedParams = serializedParams ? JSON.parse(serializedParams) : undefined;
      const res = await materialsApi.listMaterials(parsedParams);
      setData(res.data);
      setTotal(res.total);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setIsLoading(false);
    }
  }, [serializedParams]);

  useEffect(() => {
    fetchMaterials();
  }, [fetchMaterials]);

  return { data, total, isLoading, error, refetch: fetchMaterials };
}
