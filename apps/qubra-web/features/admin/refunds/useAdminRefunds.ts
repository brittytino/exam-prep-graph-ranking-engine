import { useQuery } from "@tanstack/react-query";

export function useAdminRefunds() {
  const query = useQuery({
    queryKey: ["admin", "refunds"],
    queryFn: async () => {
      const res = await fetch("/api/admin/refunds");
      const json = await res.json();
      return json.data || [];
    },
  });

  return {
    data: query.data || [],
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
