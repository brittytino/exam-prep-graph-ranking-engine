import { Effect } from "effect";
import { getRedis } from "@/src/common/redis";
import { verifyRazorpayWebhook } from "@/src/common/razorpay";
import { enqueuePaymentProcessing } from "@/src/jobs/queues";
import { InvalidSignatureError } from "./paymentsErrors";
import * as Repo from "./paymentsRepository.server";

export const processWebhookEffect = (rawBody: string, signature: string | null) =>
  Effect.gen(function* () {
    if (!verifyRazorpayWebhook(rawBody, signature)) {
      return yield* Effect.fail(new InvalidSignatureError({ message: "Invalid webhook signature" }));
    }

    let payload: Record<string, unknown>;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return yield* Effect.fail(new Error("Malformed webhook body"));
    }

    const event = payload["event"] as string;
    const entity = (payload["payload"] as { payment?: { entity?: Record<string, unknown> } })?.payment?.entity;

    if (!entity) {
      return { received: true };
    }

    const paymentId = entity["id"] as string;
    const orderId = entity["order_id"] as string;

    const idempotencyKey = `webhook:${event}:${paymentId}`;
    const redis = yield* Effect.tryPromise(() => import("@/src/common/redis").then(m => m.getRedis()));
    const alreadyProcessed = yield* Effect.tryPromise(() => redis.get(idempotencyKey));

    if (alreadyProcessed) {
      return { received: true, duplicate: true };
    }

    const existingEvent = yield* Effect.tryPromise(() => {
      const { db } = require("@/src/common/db");
      return db`SELECT id FROM transactions WHERE provider_payment_id = ${paymentId} AND status = 'paid'` as Promise<unknown[]>;
    });

    if (existingEvent.length > 0 && (event === "payment.captured" || event === "payment.authorized")) {
      yield* Effect.tryPromise(() => redis.setex(idempotencyKey, 86400, "1"));
      return { received: true, duplicate: true };
    }

    const txRecord = yield* Effect.tryPromise(() => {
      const { db } = require("@/src/common/db");
      return db`SELECT user_id as "userId", item_type as "itemType", item_id as "itemId", amount_paise as "amountPaise" FROM transactions WHERE provider_order_id = ${orderId} LIMIT 1` as Promise<unknown[]>;
    });

    if (!txRecord.length && event === "payment.captured") {
      return { received: true };
    }

    const tx = (txRecord[0] as { userId?: string; itemType?: string; itemId?: string; }) || {};

    yield* Effect.tryPromise(() =>
      enqueuePaymentProcessing({
        eventType: event,
        paymentId,
        orderId,
        userId: tx.userId ?? "",
        amountPaise: (entity["amount"] as number) ?? 0,
        itemType: tx.itemType ?? "",
        itemId: tx.itemId ?? "",
        rawPayload: payload,
      })
    );

    yield* Effect.tryPromise(() => redis.setex(idempotencyKey, 86400, "1"));

    return { received: true };
  });
