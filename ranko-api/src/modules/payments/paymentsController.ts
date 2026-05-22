import { NextRequest } from "next/server";
import { Effect, Layer, ManagedRuntime } from "effect";
import { Schema } from "@effect/schema";
import { DatabaseLive } from "@/src/common/prisma.server";
import { RedisLive } from "@/src/common/redis.server";
import { ok, fail } from "@/src/common/http";
import * as PaymentsService from "./paymentsService.server";
import { CreateOrderSchema, VerifyPaymentSchema } from "./paymentsSchema";

export const PaymentsRuntime = ManagedRuntime.make(Layer.merge(DatabaseLive, RedisLive));

export class PaymentsController {
  static async createOrder(request: NextRequest, userId: string) {
    try {
      const body = await request.json();
      const parsed = Schema.decodeUnknownSync(CreateOrderSchema)(body);

      const program = PaymentsService.createOrderEffect(userId, parsed).pipe(
        Effect.map((result) => ok(result)),
        Effect.catchAll((e: any) => {
          switch (e._tag) {
            case "InvalidPaymentAmountError": return Effect.succeed(fail(e.message, 400, "VALIDATION_ERROR", e.details));
            case "ItemNotFoundError": return Effect.succeed(fail(e.message, 404, "NOT_FOUND", e.details));
            case "AlreadyPurchasedError": return Effect.succeed(fail(e.message, 400, "ALREADY_PURCHASED", e.details));
            case "RazorpayError": return Effect.succeed(fail(e.message, 502, "BAD_GATEWAY", e.details));
            case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", e.details));
            case "CacheError": return Effect.succeed(fail("Cache error", 500, "INTERNAL_ERROR", e.details));
            default: return Effect.succeed(fail(`Internal error: ${e}`, 500, "INTERNAL_ERROR", e));
          }
        })
      );

      return await PaymentsRuntime.runPromise(program);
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
        Effect.catchAll((e: any) => {
          switch (e._tag) {
            case "InvalidSignatureError": return Effect.succeed(fail(e.message, 400, "INVALID_SIGNATURE", e.details));
            case "ItemNotFoundError": return Effect.succeed(fail(e.message, 404, "NOT_FOUND", e.details));
            case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", e.details));
            case "CacheError": return Effect.succeed(fail("Cache error", 500, "INTERNAL_ERROR", e.details));
            default: return Effect.succeed(fail(`Internal error: ${e}`, 500, "INTERNAL_ERROR", e));
          }
        })
      );

      return await PaymentsRuntime.runPromise(program);
    } catch (error) {
      return fail("Invalid request parameters", 400, "VALIDATION_ERROR", error);
    }
  }
}
