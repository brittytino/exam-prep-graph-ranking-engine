import { useQuery } from "@tanstack/react-query";
import { request } from "../../lib/effect/ApiClient";
import { Schema as S, Effect } from "effect";

// Schema for transaction
export const TransactionSchema = S.Struct({
  id: S.String,
  amount_paise: S.Number,
  currency: S.String,
  status: S.String,
  item_type: S.String,
  item_id: S.NullOr(S.String),
  payment_method: S.NullOr(S.String),
  created_at: S.Union(S.String, S.Date),
});

export const TransactionsResponseSchema = S.Struct({
  transactions: S.Array(TransactionSchema),
});

export function useTransactions() {
  return useQuery({
    queryKey: ["wallet_transactions"],
    queryFn: () =>
      Effect.runPromise(
        request(
          "/api/wallet/transactions",
          TransactionsResponseSchema,
          { method: "GET" }
        )
      ),
  });
}
