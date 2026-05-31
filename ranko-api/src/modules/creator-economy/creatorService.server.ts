import { Effect } from "effect";
import { withDb, withTransaction } from "@/src/common/prisma.server";
import * as Repo from "./creatorRepository.server";
import { NotVerifiedCreatorError, MinimumWithdrawalError, InsufficientCreatorBalanceError } from "./creatorErrors";

export const applyAsCreatorEffect = (userId: string, bio: string) =>
  Effect.gen(function* () {
    return yield* withDb(db => Effect.runPromise(Repo.applyAsCreatorTx(db, userId, bio)));
  });

export const getCreatorStatusEffect = (userId: string) =>
  Effect.gen(function* () {
    return yield* withDb(db => Effect.runPromise(Repo.getCreatorStatusTx(db, userId)));
  });

export const listCreatorSubmissionsEffect = (userId: string) =>
  Effect.gen(function* () {
    const creator = yield* withDb(db => Effect.runPromise(Repo.getCreatorStatusTx(db, userId)));
    if (!creator) return [];
    return yield* withDb(db => Effect.runPromise(Repo.listCreatorSubmissionsTx(db, creator.id)));
  });

import { SubmitMaterialType } from "@ranko/shared";

export const submitCreatorMaterialEffect = (userId: string, data: SubmitMaterialType) =>
  Effect.gen(function* () {
    const creator = yield* withDb(db => Effect.runPromise(Repo.getCreatorStatusTx(db, userId)));
    if (!creator || creator.status !== "verified") {
      return yield* Effect.fail(new NotVerifiedCreatorError({ message: "Only verified creators can submit materials" }));
    }

    return yield* withDb(db => Effect.runPromise(Repo.submitCreatorMaterialTx(db, creator.id, data)));
  });

export const getCreatorEarningsEffect = (userId: string) =>
  Effect.gen(function* () {
    const summary = yield* withDb(db => Effect.runPromise(Repo.getCreatorEarningsSummaryTx(db, userId)));
    const recentSales = yield* withDb(db => Effect.runPromise(Repo.getRecentSalesTx(db, userId)));
    const totalWithdrawn = yield* withDb(db => Effect.runPromise(Repo.getTotalWithdrawnTx(db, userId)));
    const withdrawals = yield* withDb(db => Effect.runPromise(Repo.getWithdrawalsTx(db, userId)));

    const totalEarningsPaise = Number(summary?.total_earnings || 0);
    const pendingBalancePaise = totalEarningsPaise - totalWithdrawn;

    return {
      totalEarningsPaise,
      pendingBalancePaise,
      recentEarnings: recentSales.map(s => ({
        materialTitle: s.material_title,
        amountPaise: s.creator_amount_paise,
        date: s.created_at,
      })),
      withdrawals: withdrawals.map(w => ({
        id: w.id,
        amountPaise: w.amount_paise,
        status: w.status,
        createdAt: w.created_at,
      })),
    };
  });

export const requestWithdrawalEffect = (userId: string, amountPaise: number) =>
  Effect.gen(function* () {
    if (amountPaise < 10000) {
      return yield* Effect.fail(new MinimumWithdrawalError({ message: "Minimum withdrawal amount is ₹100 (10000 paise)" }));
    }

    const lockKey = `withdrawal:lock:${userId}`;
    const acquired = yield* Effect.tryPromise({
      try: async () => {
        const { getRedis } = await import("@/src/common/redis");
        return await getRedis().set(lockKey, "1", "EX", 10, "NX");
      },
      catch: (e) => e
    }).pipe(Effect.catchAll(() => Effect.succeed(false)));

    if (!acquired) {
      return yield* Effect.fail(new Error("Another withdrawal is currently being processed. Please try again in a few seconds."));
    }

    try {
      return yield* withTransaction(async (tx) => {
        await Effect.runPromise(Repo.getCreatorForUpdateTx(tx, userId));
        const summary = await Effect.runPromise(Repo.getCreatorEarningsSummaryTx(tx, userId));
        const totalEarned = Number(summary?.total_earnings || 0);
        const totalWithdrawn = await Effect.runPromise(Repo.getTotalWithdrawnTx(tx, userId));
        
        const balance = totalEarned - totalWithdrawn;

        if (amountPaise > balance) {
          throw new InsufficientCreatorBalanceError({ message: "Insufficient balance" });
        }

        return await Effect.runPromise(Repo.requestWithdrawalTx(tx, userId, amountPaise));
      });
    } finally {
      yield* Effect.tryPromise(async () => {
        const { getRedis } = await import("@/src/common/redis");
        await getRedis().del(lockKey);
      }).pipe(Effect.catchAll(() => Effect.succeed(0)));
    }
  });

export const executePayoutEffect = (withdrawalId: string) =>
  Effect.gen(function* () {
    const lockKey = `payout:lock:${withdrawalId}`;
    const acquired = yield* Effect.tryPromise({
      try: async () => {
        const { getRedis } = await import("@/src/common/redis");
        return await getRedis().set(lockKey, "1", "EX", 10, "NX");
      },
      catch: (e) => e
    }).pipe(Effect.catchAll(() => Effect.succeed(false)));

    if (!acquired) {
      return yield* Effect.fail(new Error("Payout is currently being processed."));
    }

    try {
      return yield* withTransaction(async (tx) => {
        const withdrawal = await Effect.runPromise(Repo.getWithdrawalForUpdateTx(tx, withdrawalId));
        if (!withdrawal) {
          throw new Error("Withdrawal not found");
        }

        if (withdrawal.status === 'paid') {
          throw new Error("Withdrawal already paid");
        }

        // Simulate Razorpay Payout (in a real app, integrate with razorpay.payouts.create)
        const payoutId = `pout_sim_${Date.now()}`;

        return await Effect.runPromise(Repo.markWithdrawalPaidTx(tx, withdrawalId, payoutId));
      });
    } finally {
      yield* Effect.tryPromise(async () => {
        const { getRedis } = await import("@/src/common/redis");
        await getRedis().del(lockKey);
      }).pipe(Effect.catchAll(() => Effect.succeed(0)));
    }
  });
