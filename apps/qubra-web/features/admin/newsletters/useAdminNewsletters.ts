import { useQuery } from "@tanstack/react-query";

export function useAdminNewsletters() {
  const query = useQuery({
    queryKey: ["admin", "newsletters"],
    queryFn: async () => {
      const res = await fetch("/api/admin/newsletters");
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
