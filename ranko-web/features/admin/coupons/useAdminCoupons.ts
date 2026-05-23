import { useQuery } from "@tanstack/react-query";

export function useAdminCoupons() {
  const query = useQuery({
    queryKey: ["admin", "coupons"],
    queryFn: async () => {
      const res = await fetch("/api/admin/coupons");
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
