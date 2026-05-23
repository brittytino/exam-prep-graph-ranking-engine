import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/features/auth/useAuth';

export function useAnalytics(examId?: string) {
  const { session } = useAuth();
  
  return useQuery({
    queryKey: ['analytics', examId],
    queryFn: async () => {
      if (!examId) throw new Error("examId required");
      const res = await api.get(`/api/analytics?examId=${examId}`);
      return res.data;
    },
    enabled: !!session && !!examId,
  });
}
