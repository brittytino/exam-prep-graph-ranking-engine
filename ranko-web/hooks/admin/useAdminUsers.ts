import { useState, useEffect, useCallback } from "react";
import { adminApi } from "../../lib/api/admin";

export function useAdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchUsers = useCallback(async (page = 1, limit = 50, search = "") => {
    setIsLoading(true);
    try {
      const data = await adminApi.listUsers({ page, limit, search });
      setUsers(data.users || data || []);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const changeRole = async (userId: string, role: "user" | "creator" | "admin") => {
    try {
      await adminApi.updateUserRole({ userId, role });
      await fetchUsers();
    } catch (err) {
      alert("Failed to update role");
    }
  };

  return { users, isLoading, error, fetchUsers, changeRole };
}
