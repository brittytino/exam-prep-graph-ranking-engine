import { Effect } from "effect";
import { Prisma } from "@prisma/client";
import { getCache, setCache, delCache } from "@/src/common/redis.server";
import { withTransaction } from "@/src/common/prisma.server";
import { WalletNotFoundError, InsufficientBalanceError, InvalidAmountError } from "./walletErrors";
import * as Repo from "./walletRepository.server";
import { WalletOpOptionsDto, WalletHistoryOptionsDto } from "./walletSchema";

const WALLET_BALANCE_TTL = 5;

const getCacheKey = (userId: string) => `wallet:balance:${userId}`;

export const invalidateBalanceCache = (userId: string) =>
  delCache(getCacheKey(userId)).pipe(Effect.catchAll(() => Effect.succeed(0)));

export const getBalanceEffect = (userId: string) =>
  Effect.gen(function* () {
    const cacheKey = getCacheKey(userId);
    const cached = yield* getCache(cacheKey).pipe(Effect.catchAll(() => Effect.succeed(null)));
    
    if (cached !== null) {
      return parseInt(cached, 10);
    }

    const wallet = yield* Repo.getWallet(userId);
    if (!wallet) {
      yield* Repo.ensureWallet(userId);
      return 0;
    }

    yield* setCache(cacheKey, String(wallet.balancePaise), WALLET_BALANCE_TTL).pipe(
      Effect.catchAll(() => Effect.succeed("OK" as const))
    );

    return wallet.balancePaise;
  });

export const creditWalletEffect = (opts: WalletOpOptionsDto) =>
  Effect.gen(function* () {
    if (opts.amountPaise <= 0) {
      return yield* Effect.fail(new InvalidAmountError({ message: "Amount must be positive" }));
    }

    const txRecord = yield* withTransaction<unknown, WalletNotFoundError>(async (tx) => {
      const existing = await Repo.checkIdempotencyTx(tx, opts.idempotencyKey);
      if (existing) return existing;

      await Repo.ensureWalletTx(tx, opts.userId);

      const rows = await Repo.getWalletForUpdateTx(tx, opts.userId);
      if (!rows.length) throw new WalletNotFoundError({ message: "Wallet not found" });
      const walletRow = rows[0] as { balance_paise: number };

      const newBalance = walletRow.balance_paise + opts.amountPaise;

      await Repo.updateBalanceTx(tx, opts.userId, newBalance);

      return await Repo.createWalletTxRecordTx(tx, {
        userId: opts.userId,
        amountPaise: opts.amountPaise,
        balanceAfterPaise: newBalance,
        type: opts.type,
        idempotencyKey: opts.idempotencyKey,
        referenceId: opts.referenceId ?? null,
        referenceType: opts.referenceType ?? null,
        metadata: (opts.metadata ?? {}) as Prisma.InputJsonValue,
      });
    });

    yield* invalidateBalanceCache(opts.userId);

    return txRecord;
  });

export const debitWalletEffect = (opts: WalletOpOptionsDto) =>
  Effect.gen(function* () {
    if (opts.amountPaise <= 0) {
      return yield* Effect.fail(new InvalidAmountError({ message: "Amount must be positive" }));
    }

    const txRecord = yield* withTransaction<unknown, WalletNotFoundError | InsufficientBalanceError>(async (tx) => {
      const existing = await Repo.checkIdempotencyTx(tx, opts.idempotencyKey);
      if (existing) return existing;

      const rows = await Repo.getWalletForUpdateTx(tx, opts.userId);
      if (!rows.length) throw new WalletNotFoundError({ message: "Wallet not found" });
      const walletRow = rows[0] as { balance_paise: number };

      if (walletRow.balance_paise < opts.amountPaise) {
        throw new InsufficientBalanceError({
          message: "Insufficient balance",
          required: opts.amountPaise,
          available: walletRow.balance_paise,
        });
      }

      const newBalance = walletRow.balance_paise - opts.amountPaise;

      await Repo.updateBalanceTx(tx, opts.userId, newBalance);

      return await Repo.createWalletTxRecordTx(tx, {
        userId: opts.userId,
        amountPaise: -opts.amountPaise,
        balanceAfterPaise: newBalance,
        type: opts.type,
        idempotencyKey: opts.idempotencyKey,
        referenceId: opts.referenceId ?? null,
        referenceType: opts.referenceType ?? null,
        metadata: (opts.metadata ?? {}) as Prisma.InputJsonValue,
      });
    });

    yield* invalidateBalanceCache(opts.userId);

    return txRecord;
  });

export const getTransactionHistoryEffect = (opts: WalletHistoryOptionsDto) =>
  Effect.gen(function* () {
    const take = Math.min(opts.limit ?? 20, 100);
    const transactions = yield* Repo.getHistory(opts.userId, take, opts.cursor, opts.type);

    const hasMore = transactions.length > take;
    const data = hasMore ? transactions.slice(0, take) : transactions;
    const nextCursor = hasMore ? data[data.length - 1]?.id : undefined;

    return {
      transactions: data,
      pagination: {
        hasMore,
        nextCursor,
        limit: take,
      },
    };
  });
