import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Effect } from "effect";
import { adminUsersService } from "./adminUsersService";
import { UpdateUserRoleDto } from "./adminUsersSchema";

export function useAdminUsers(page = 1, limit = 50, search = "") {
  const queryClient = useQueryClient();
  const queryKey = ["admin", "users", { page, limit, search }];

  const { data, isLoading, error, refetch } = useQuery({
    queryKey,
    queryFn: async () => {
      return await Effect.runPromise(
        adminUsersService.listUsers({ page, limit, search })
      );
    },
  });

  const changeRoleMutation = useMutation({
    mutationFn: async (params: UpdateUserRoleDto) => {
      return await Effect.runPromise(adminUsersService.updateUserRole(params));
    },
    onSuccess: () => {
      // Invalidate users queries to refetch the updated data
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    },
    onError: (err) => {
      // You can trigger a toast notification here
      console.error("Failed to update role", err);
      console.warn("Failed to update role");
    },
  });

  const changeRole = (userId: string, role: "user" | "creator" | "admin") => {
    changeRoleMutation.mutate({ userId, role });
  };

  return {
    users: data?.users || [],
    total: data?.total || 0,
    isLoading,
    error,
    fetchUsers: refetch, // Kept for backwards compatibility
    changeRole,
    isChangingRole: changeRoleMutation.isPending,
  };
}
