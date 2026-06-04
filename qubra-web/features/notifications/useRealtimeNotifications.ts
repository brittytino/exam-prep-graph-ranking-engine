import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { Effect, Fiber, Schedule, Duration } from "effect";

export function useRealtimeNotifications() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["user", "notifications"],
    queryFn: async () => {
      const res = await fetch("/api/notifications");
      if (!res.ok) throw new Error("Failed to fetch notifications");
      const json = await res.json();
      return json;
    },
  });

  // Effect-powered polling
  useEffect(() => {
    // Create an effect that refetches every 30 seconds
    const fetchLoop = Effect.repeat(
      Effect.tryPromise(() => queryClient.refetchQueries({ queryKey: ["user", "notifications"] })).pipe(
        Effect.catchAll(() => Effect.succeed(null))
      ),
      Schedule.spaced(Duration.seconds(30))
    );

    const fiber = Effect.runFork(fetchLoop);

    return () => {
      Effect.runPromise(Fiber.interrupt(fiber));
    };
  }, [queryClient]);

  return {
    notifications: query.data?.notifications || [],
    unreadCount: query.data?.unreadCount || 0,
    isLoading: query.isLoading,
  };
}
