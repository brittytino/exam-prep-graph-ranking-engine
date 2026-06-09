import { withDb } from "@/src/common/prisma.server";
import { WalletTxType, Prisma } from "@prisma/client";

export interface WalletTxCreateData {
  readonly userId: string;
  readonly amountPaise: number;
  readonly balanceAfterPaise: number;
  readonly type: WalletTxType;
  readonly idempotencyKey: string;
  readonly referenceId: string | null;
  readonly referenceType: string | null;
  readonly metadata: Prisma.InputJsonValue;
}

export const ensureWallet = (userId: string) =>
  withDb((db) =>
    db.$executeRaw`
      INSERT INTO wallets (user_id, balance_paise, updated_at)
      VALUES (${userId}::UUID, 0, NOW())
      ON CONFLICT (user_id) DO NOTHING
    `
  );

export const getWallet = (userId: string) =>
  withDb((db) => db.wallet.findUnique({ where: { userId } }));

export const checkIdempotencyTx = (tx: Prisma.TransactionClient, idempotencyKey: string) =>
  tx.walletTransaction.findUnique({
    where: { idempotencyKey },
  });

export const getWalletForUpdateTx = (tx: Prisma.TransactionClient, userId: string) =>
  tx.$queryRaw<{ balance_paise: number }[]>`
    SELECT balance_paise FROM wallets WHERE user_id = ${userId}::UUID FOR UPDATE
  `;

export const ensureWalletTx = (tx: Prisma.TransactionClient, userId: string) =>
  tx.$executeRaw`
    INSERT INTO wallets (user_id, balance_paise, updated_at)
    VALUES (${userId}::UUID, 0, NOW())
    ON CONFLICT (user_id) DO NOTHING
  `;

export const updateBalanceTx = (tx: Prisma.TransactionClient, userId: string, newBalance: number) =>
  tx.$executeRaw`
    UPDATE wallets SET balance_paise = ${newBalance}, updated_at = NOW()
    WHERE user_id = ${userId}::UUID
  `;

export const createWalletTxRecordTx = (tx: Prisma.TransactionClient, data: WalletTxCreateData) =>
  tx.walletTransaction.create({ data });

export const getHistory = (userId: string, limit: number, cursor?: string, type?: WalletTxType) =>
  withDb((db) =>
    db.walletTransaction.findMany({
      where: {
        userId,
        ...(type ? { type } : {}),
        ...(cursor ? { id: { lt: cursor } } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: limit + 1,
    })
  );
