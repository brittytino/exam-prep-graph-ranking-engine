import { useQuery } from "@tanstack/react-query";

export function useAdminRoles() {
  const query = useQuery({
    queryKey: ["admin", "roles"],
    queryFn: async () => {
      const res = await fetch("/api/admin/roles");
      const json = await res.json();
      return json.data || { roles: [], permissionGroups: [] };
    },
  });

  return {
    data: query.data || { roles: [], permissionGroups: [] },
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
