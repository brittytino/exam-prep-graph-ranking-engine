import { useQuery } from "@tanstack/react-query";
import { Effect } from "effect";
import { adminTransactionsService } from "./adminTransactionsService";

export function useAdminTransactions() {
  const query = useQuery({
    queryKey: ["admin", "transactions"],
    queryFn: () => Effect.runPromise(adminTransactionsService.listTransactions()),
  });

  return {
    data: query.data || [],
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
