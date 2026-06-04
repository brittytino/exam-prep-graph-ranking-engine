import { Effect } from "effect";
import { getRedis } from "@/src/common/redis";
import { verifyRazorpayWebhook } from "@/src/common/razorpay";
import { enqueuePaymentProcessing } from "@/src/jobs/queues";
import { InvalidSignatureError } from "./paymentsErrors";
import * as Repo from "./paymentsRepository.server";

export const processWebhookEffect = (rawBody: string, signature: string | null, provider: "stripe" | "razorpay" = "razorpay") =>
  Effect.gen(function* () {
    if (provider === "razorpay") {
      if (!verifyRazorpayWebhook(rawBody, signature)) {
        return yield* Effect.fail(new InvalidSignatureError({ message: "Invalid webhook signature" }));
      }
    } else if (provider === "stripe") {
      // In a real app we'd use stripe.webhooks.constructEvent(rawBody, signature, env.STRIPE_WEBHOOK_SECRET)
      // Here we just accept it if signature is present for demo
      if (!signature) {
        return yield* Effect.fail(new InvalidSignatureError({ message: "Invalid webhook signature" }));
      }
    }

    let payload: Record<string, unknown>;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return yield* Effect.fail(new Error("Malformed webhook body"));
    }

    let event = "";
    let paymentId = "";
    let orderId = "";
    let amount = 0;

    if (provider === "razorpay") {
      event = payload["event"] as string;
      
      if (event.startsWith("subscription.")) {
        const subEntity = (payload["payload"] as any)?.subscription?.entity;
        if (!subEntity) return { received: true };
        paymentId = subEntity["id"] as string; // Use sub ID as idempotency key part
        orderId = subEntity["id"] as string;
        amount = 0;
      } else {
        const entity = (payload["payload"] as { payment?: { entity?: Record<string, unknown> } })?.payment?.entity;
        if (!entity) return { received: true };
        paymentId = entity["id"] as string;
        orderId = (entity["order_id"] as string) || (entity["subscription_id"] as string);
        amount = (entity["amount"] as number) ?? 0;
      }
    } else {
      event = payload["type"] as string;
      const object = (payload["data"] as { object?: Record<string, unknown> })?.object;
      if (!object) return { received: true };
      paymentId = object["id"] as string;
      orderId = (object["metadata"] as Record<string, unknown>)?.["order_id"] as string || object["payment_intent"] as string;
      amount = (object["amount_received"] as number) ?? 0;
    }

    const idempotencyKey = `webhook:${event}:${paymentId}`;
    const redis = yield* Effect.tryPromise(() => import("@/src/common/redis").then(m => m.getRedis()));
    
    // Attempt to acquire lock atomically. If it already exists, it's a duplicate.
    const acquired = yield* Effect.tryPromise(() => redis.set(idempotencyKey, "processing", "EX", 86400, "NX"));

    if (!acquired) {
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
        amountPaise: amount,
        itemType: tx.itemType ?? "",
        itemId: tx.itemId ?? "",
        rawPayload: payload,
      })
    );

    yield* Effect.tryPromise(() => redis.set(idempotencyKey, "completed", "EX", 86400));

    return { received: true };
  });
