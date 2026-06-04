import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { request } from "../../lib/effect/ApiClient";
import { Schema as S, Effect } from "effect";
import { PricingPlanSchema } from "./usePlans";

export const SubscriptionSchema = S.Struct({
  id: S.String,
  userId: S.String,
  planId: S.String,
  status: S.String,
  autoRenew: S.Boolean,
  startsAt: S.String,
  expiresAt: S.String,
  plan: S.optional(PricingPlanSchema),
});

export const SubscriptionsResponseSchema = S.Struct({
  success: S.Boolean,
  subscriptions: S.Array(SubscriptionSchema),
});

export function useSubscriptions() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["subscriptions"],
    queryFn: () =>
      Effect.runPromise(
        request(
          "/api/payments/subscriptions",
          SubscriptionsResponseSchema,
          { method: "GET" }
        )
      ),
  });

  const cancelMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/payments/subscriptions?id=${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to cancel subscription");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
  });

  return { ...query, cancelSubscription: cancelMutation.mutate, isCancelling: cancelMutation.isPending };
}
