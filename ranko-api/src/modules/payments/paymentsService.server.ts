import { Effect, Redacted } from "effect";
import crypto from "crypto";
import { env } from "@/src/config/env";
import { getRazorpayClient } from "@/src/common/razorpay";
import { getCache, setCache, delCache } from "@/src/common/redis.server";
import { withTransaction } from "@/src/common/prisma.server";
import { enqueueEmail } from "@/src/jobs/queues";
import { creditWalletEffect } from "@/src/modules/wallet/walletService.server";
import * as Repo from "./paymentsRepository.server";
import {
  InvalidPaymentAmountError,
  InvalidSignatureError,
  ItemNotFoundError,
  AlreadyPurchasedError,
  RazorpayError,
} from "./paymentsErrors";
import { CreateOrderDto, VerifyPaymentDto } from "./paymentsSchema";

const MIN_AMOUNT = 500;
const MAX_AMOUNT = 10000000;
const IDEMPOTENCY_LOCK_TTL = 30;

export const createOrderEffect = (userId: string, opts: CreateOrderDto) =>
  Effect.gen(function* () {
    let amount = 0;
    let receipt = "";
    let notesItemId = "";

    if (opts.itemType === "material") {
      if (!opts.itemId) return yield* Effect.fail(new ItemNotFoundError({ message: "itemId required" }));
      const material = yield* Repo.getMaterial(opts.itemId);
      if (!material) return yield* Effect.fail(new ItemNotFoundError({ message: "Material not found" }));
      if (material.pricePaise <= 0) return yield* Effect.fail(new InvalidPaymentAmountError({ message: "Free material" }));

      const existing = yield* Repo.checkMaterialPurchased(userId, opts.itemId);
      if (existing) return yield* Effect.fail(new AlreadyPurchasedError({ message: "Already purchased" }));

      amount = material.pricePaise;
      receipt = `mat_${opts.itemId.slice(0, 8)}_${Date.now()}`;
      notesItemId = opts.itemId;
    } else if (opts.itemType === "plan") {
      if (!opts.itemId) return yield* Effect.fail(new ItemNotFoundError({ message: "itemId required" }));
      const plan = yield* Repo.getPlan(opts.itemId);
      if (!plan) return yield* Effect.fail(new ItemNotFoundError({ message: "Plan not found" }));
      if (plan.amountPaise <= 0) return yield* Effect.fail(new InvalidPaymentAmountError({ message: "Free plan" }));

      amount = plan.amountPaise;
      receipt = `plan_${plan.code}_${Date.now()}`;
      notesItemId = opts.itemId;
    } else if (opts.itemType === "wallet_topup") {
      if (!opts.amountPaise || opts.amountPaise < MIN_AMOUNT || opts.amountPaise > MAX_AMOUNT) {
        return yield* Effect.fail(new InvalidPaymentAmountError({ message: "Invalid top-up amount" }));
      }
      amount = opts.amountPaise;
      receipt = `topup_${userId.slice(0, 8)}_${Date.now()}`;
      notesItemId = userId;
    }

    if (amount < MIN_AMOUNT) {
      return yield* Effect.fail(new InvalidPaymentAmountError({ message: "Amount too small" }));
    }

    const razorpay = getRazorpayClient();
    const order = yield* Effect.tryPromise({
      try: () =>
        razorpay.orders.create({
          amount,
          currency: "INR",
          receipt,
          notes: { userId, itemType: opts.itemType, itemId: notesItemId },
        }),
      catch: (e) => new RazorpayError({ message: "Razorpay order creation failed", details: e }),
    });

    yield* Repo.createTransaction({
      userId,
      provider: "razorpay",
      providerOrderId: order.id,
      itemType: opts.itemType,
      itemId: notesItemId || userId,
      amountPaise: amount,
      currency: "INR",
      status: "created",
      metadataJson: { receipt, orderId: order.id },
    });

    return { orderId: order.id, amount, currency: "INR", key: process.env["RAZORPAY_KEY_ID"] };
  });

export const verifyPaymentEffect = (userId: string, opts: VerifyPaymentDto) =>
  Effect.gen(function* () {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = opts;

    const expectedSignature = crypto
      .createHmac("sha256", Redacted.value(env.RAZORPAY_KEY_SECRET))
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest("hex");

    const sigBuffer = Buffer.from(razorpaySignature);
    const expBuffer = Buffer.from(expectedSignature);

    if (sigBuffer.length !== expBuffer.length || !crypto.timingSafeEqual(sigBuffer, expBuffer)) {
      return yield* Effect.fail(new InvalidSignatureError({ message: "Invalid payment signature" }));
    }

    const lockKey = `payment:lock:${razorpayPaymentId}`;
    
    // Acquire idempotency lock using Redis SET NX
    const acquired = yield* Effect.tryPromise({
      try: async () => {
        const { getRedis } = await import("@/src/common/redis"); // use raw redis for NX
        return await getRedis().set(lockKey, "1", "EX", IDEMPOTENCY_LOCK_TTL, "NX");
      },
      catch: (e) => e
    }).pipe(Effect.catchAll(() => Effect.succeed(false)));

    if (!acquired) {
      const existingTx = yield* Repo.getTransactionByPaymentId(razorpayPaymentId, userId);
      if (existingTx?.status === "paid") {
        return { status: "already_processed", transactionId: existingTx.id };
      }
    }

    try {
      const result = yield* withTransaction<{ alreadyProcessed: boolean; transactionId: string; itemType: string; itemId?: string; amountPaise: number; }, ItemNotFoundError>(async (tx) => {
        const rows = await Repo.getTransactionForUpdateTx(tx, razorpayOrderId, userId);
        if (!rows.length) throw new ItemNotFoundError({ message: "Transaction not found" });
        const txRow = rows[0]!;

        if (txRow.status === "paid") {
          return { alreadyProcessed: true as const, transactionId: txRow.id, itemType: txRow.item_type, amountPaise: 0 };
        }

        await Repo.markTransactionPaidTx(tx, txRow.id, razorpayPaymentId);

        // Process purchase directly in transaction if material
        if (txRow.item_type === "material") {
          await Repo.createMaterialPurchaseTx(tx, userId, txRow.item_id, txRow.id);
          const creatorRows = await Repo.getMaterialCreatorTx(tx, txRow.item_id);
          if (creatorRows.length && creatorRows[0]!.creator_id) {
            const creatorAmount = Math.floor((txRow.amount_paise * env.CREATOR_REVENUE_SPLIT_BPS) / 10000);
            const platformAmount = txRow.amount_paise - creatorAmount;
            await Repo.createCreatorEarningsTx(tx, creatorRows[0]!.creator_id, txRow.id, txRow.item_id, txRow.amount_paise, creatorAmount, platformAmount);
          }
        }

        return { alreadyProcessed: false, transactionId: txRow.id, itemType: txRow.item_type, itemId: txRow.item_id, amountPaise: txRow.amount_paise };
      });

      if (!result.alreadyProcessed) {
        if (result.itemType === "wallet_topup") {
          yield* creditWalletEffect({
            userId,
            amountPaise: result.amountPaise,
            type: "top_up",
            idempotencyKey: `topup_${razorpayPaymentId}`,
            referenceId: result.transactionId,
            referenceType: "transaction",
            metadata: { orderId: razorpayOrderId, paymentId: razorpayPaymentId },
          });
        } else if (result.itemType === "plan") {
          const plan = yield* Repo.getPlan(result.itemId as string);
          if (plan) {
            const now = new Date();
            const expiresAt = new Date(now.getTime() + (plan.durationDays * 86400000));
            const trialEndsAt = plan.isTrial && plan.trialDays ? new Date(now.getTime() + (plan.trialDays * 86400000)) : null;

            yield* Effect.tryPromise(() => {
               const { db } = require("@/src/common/db");
               return db`
                INSERT INTO subscriptions (user_id, plan_id, transaction_id, status, starts_at, expires_at)
                VALUES (${userId}, ${plan.id}, ${result.transactionId}, 'active', ${now}, ${expiresAt})
                ON CONFLICT (transaction_id) DO NOTHING
               `;
            });
          }
        }

        const user = yield* Repo.getUserEmail(userId);
        if (user) {
          yield* Effect.tryPromise(() =>
            enqueueEmail({
              to: user.email,
              template: "payment_success",
              variables: {
                name: user.fullName ?? "there",
                amount: `₹${(result.amountPaise / 100).toFixed(2)}`,
                itemType: result.itemType,
              },
              userId,
            })
          ).pipe(Effect.catchAll(() => Effect.succeed(null)));
        }
      }

      return {
        status: "success",
        transactionId: result.transactionId,
        itemType: result.itemType,
      };
    } finally {
      yield* delCache(lockKey).pipe(Effect.catchAll(() => Effect.succeed(0)));
    }
  });
