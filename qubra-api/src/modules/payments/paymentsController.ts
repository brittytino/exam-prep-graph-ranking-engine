import { NextRequest } from "next/server";
import { Effect, Layer, ManagedRuntime } from "effect";
import { Schema } from "@effect/schema";
import { DatabaseLive } from "@/src/common/prisma.server";
import { RedisLive } from "@/src/common/redis.server";
import { ok, fail } from "@/src/common/http";
import * as PaymentsService from "./paymentsService.server";
import { CreateOrderSchema, VerifyPaymentSchema } from "@qubra/shared";

export const PaymentsRuntime = ManagedRuntime.make(Layer.merge(DatabaseLive, RedisLive));

export class PaymentsController {
  static async createOrder(request: NextRequest, userId: string) {
    try {
      const body = await request.json();
      const parsed = Schema.decodeUnknownSync(CreateOrderSchema)(body);

      const program: any = (parsed.itemType === "plan" && parsed.itemId)
        ? PaymentsService.createSubscriptionEffect(userId, { planId: parsed.itemId }).pipe(
            Effect.map((result) => ({ ...result, isSubscription: true }))
          )
        : PaymentsService.createOrderEffect(userId, parsed);

      const finalProgram = program.pipe(
        Effect.map((result: any) => ok(result)),
        Effect.catchAll((e) => {
          const err = e as { _tag?: string; message?: string; details?: unknown };
          switch (err._tag) {
            case "InvalidPaymentAmountError": return Effect.succeed(fail(err.message || "Invalid amount", 400, "INVALID_AMOUNT", err.details));
            case "AlreadyPurchasedError": return Effect.succeed(fail(err.message || "Already purchased", 400, "ALREADY_PURCHASED", err.details));
            case "ItemNotFoundError": return Effect.succeed(fail(err.message || "Not found", 404, "NOT_FOUND", err.details));
            case "RazorpayError": return Effect.succeed(fail(err.message || "Payment gateway error", 502, "PAYMENT_GATEWAY_ERROR", err.details));
            case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", err.details));
            case "CacheError": return Effect.succeed(fail("Cache error", 500, "INTERNAL_ERROR", err.details));
            default: return Effect.succeed(fail(`Internal error`, 500, "INTERNAL_ERROR", e));
          }
        })
      );

      return await PaymentsRuntime.runPromise(finalProgram);
    } catch (error) {
      return fail("Invalid request parameters", 400, "VALIDATION_ERROR", error);
    }
  }

  static async verifyPayment(request: NextRequest, userId: string) {
    try {
      const body = await request.json();
      const parsed = Schema.decodeUnknownSync(VerifyPaymentSchema)(body);

      const program = PaymentsService.verifyPaymentEffect(userId, parsed).pipe(
        Effect.map((result) => ok(result)),
        Effect.catchAll((e) => {
          const err = e as { _tag?: string; message?: string; details?: unknown };
          switch (err._tag) {
            case "InvalidSignatureError": return Effect.succeed(fail(err.message || "Invalid signature", 400, "INVALID_SIGNATURE", err.details));
            case "ItemNotFoundError": return Effect.succeed(fail(err.message || "Not found", 404, "NOT_FOUND", err.details));
            case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", err.details));
            case "CacheError": return Effect.succeed(fail("Cache error", 500, "INTERNAL_ERROR", err.details));
            default: return Effect.succeed(fail(`Internal error`, 500, "INTERNAL_ERROR", e));
          }
        })
      );

      return await PaymentsRuntime.runPromise(program);
    } catch (error) {
      return fail("Invalid request parameters", 400, "VALIDATION_ERROR", error);
    }
  }
}
