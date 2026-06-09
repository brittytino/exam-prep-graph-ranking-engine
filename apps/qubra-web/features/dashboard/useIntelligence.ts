import { useState, useEffect, useCallback } from 'react';

export interface IntelligenceData {
  recommendations: Array<{
    id: string;
    type: string;
    targetId: string;
    reason: string;
  }>;
  weakConcepts: Array<{
    id: string;
    topic: {
      nameTa: string;
      nameEn: string;
    };
    masteryScore: number;
  }>;
  burnoutScore: number;
  testReadiness: number;
  dueRevisions: number;
}

export function useIntelligence() {
  const [data, setData] = useState<IntelligenceData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState<any>(null);

  const mutate = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/intelligence/dashboard');
      if (!res.ok) throw new Error('Failed to fetch intelligence data');
      const json = await res.json();
      if (json.success) setData(json.data);
      else setIsError(new Error(json.error));
    } catch (err) {
      setIsError(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    mutate();
  }, [mutate]);

  return {
    data,
    isLoading,
    isError,
    mutate,
  };
}
