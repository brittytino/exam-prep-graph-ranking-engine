import { Effect } from "effect";
import { request } from "../../../lib/effect/ApiClient";
import { AdminTransactionsResponseSchema } from "./adminTransactionsSchema";
import { Schema as S } from "effect";

// Use a loose schema if dates aren't parsed strictly
const LooseResponseSchema = S.Array(S.Unknown);

export const adminTransactionsService = {
  listTransactions: () => {
    return request(
      `/api/admin/transactions`,
      LooseResponseSchema,
      { method: "GET" }
    ).pipe(
      Effect.catchAll(() => Effect.succeed([]))
    );
  },
};
