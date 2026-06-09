import { Schema as S } from "effect";

export const TransactionUserSchema = S.Struct({
  id: S.String,
  fullName: S.String,
});

export const AdminTransactionSchema = S.Struct({
  id: S.String,
  userId: S.String,
  provider: S.String,
  providerOrderId: S.String,
  itemType: S.String,
  amountPaise: S.Number,
  status: S.String,
  createdAt: S.String,
  user: TransactionUserSchema,
});

export const AdminTransactionsResponseSchema = S.Struct({
  data: S.Array(AdminTransactionSchema),
});

export type AdminTransaction = S.Schema.Type<typeof AdminTransactionSchema>;
