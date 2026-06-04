import { useQuery } from "@tanstack/react-query";
import { request } from "../../lib/effect/ApiClient";
import { Schema as S, Effect } from "effect";

export const PricingPlanSchema = S.Struct({
  id: S.String,
  code: S.String,
  title_ta: S.String,
  title_en: S.String,
  amount_paise: S.Number,
  duration_days: S.Number,
  is_trial: S.Boolean,
  trial_days: S.Number,
  is_active: S.Boolean,
  metadata_json: S.Unknown,
});

export const PlansResponseSchema = S.Struct({
  plans: S.Array(PricingPlanSchema),
});

export function usePlans() {
  return useQuery({
    queryKey: ["pricing_plans"],
    queryFn: () =>
      Effect.runPromise(
        request(
          "/api/payments/plans",
          PlansResponseSchema,
          { method: "GET" }
        )
      ),
  });
}
