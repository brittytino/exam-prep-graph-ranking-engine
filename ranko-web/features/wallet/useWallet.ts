import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { Effect, Fiber, Schedule, Duration } from "effect";

export function useWallet() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["wallet", "balance"],
    queryFn: async () => {
      const res = await fetch("/api/wallet/balance");
      if (!res.ok) throw new Error("Failed to fetch wallet balance");
      const json = await res.json();
      return json;
    },
  });

  // Effect-powered polling for live wallet balance refresh
  useEffect(() => {
    const fetchLoop = Effect.repeat(
      Effect.tryPromise(() => queryClient.refetchQueries({ queryKey: ["wallet", "balance"] })).pipe(
        Effect.catchAll(() => Effect.succeed(null))
      ),
      Schedule.spaced(Duration.seconds(30)) // Refresh wallet balance every 30 seconds
    );

    const fiber = Effect.runFork(fetchLoop);

    return () => {
      Effect.runPromise(Fiber.interrupt(fiber));
    };
  }, [queryClient]);

  return {
    balance: query.data?.balance || 0,
    currency: query.data?.currency || 'INR',
    isLoading: query.isLoading,
  };
}
