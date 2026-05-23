import { useQuery } from "@tanstack/react-query";
import { Effect, Schema as S } from "effect";
import { request } from "../../../lib/effect/ApiClient";

const LooseResponseSchema = S.Array(S.Unknown);

export const adminNotificationsService = {
  listNotifications: () => {
    return request(
      `/api/admin/notifications`,
      LooseResponseSchema,
      { method: "GET" }
    ).pipe(
      Effect.catchAll(() => Effect.succeed([]))
    );
  },
};

export function useAdminNotifications() {
  const query = useQuery({
    queryKey: ["admin", "notifications"],
    queryFn: () => Effect.runPromise(adminNotificationsService.listNotifications()),
  });

  return {
    data: query.data || [],
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
