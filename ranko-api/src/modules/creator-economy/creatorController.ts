import { NextRequest } from "next/server";
import { Effect, Layer, ManagedRuntime } from "effect";
import { Schema } from "@effect/schema";
import { DatabaseLive } from "@/src/common/prisma.server";
import { RedisLive } from "@/src/common/redis.server";
import { ok, fail } from "@/src/common/http";
import * as CreatorService from "./creatorService.server";
import { ApplyCreatorSchema, SubmitMaterialSchema, RequestWithdrawalSchema } from "./creatorSchema";

export const CreatorRuntime = ManagedRuntime.make(Layer.merge(DatabaseLive, RedisLive));

export class CreatorController {
  static async apply(request: NextRequest, userId: string) {
    try {
      const body = await request.json();
      const parsed = Schema.decodeUnknownSync(ApplyCreatorSchema)(body);

      const program = CreatorService.applyAsCreatorEffect(userId, parsed.bio).pipe(
        Effect.map((creator) => ok({ creator })),
        Effect.catchAll((e: any) => {
          switch (e._tag) {
            case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", e.details));
            default: return Effect.succeed(fail(`Internal error: ${e}`, 500, "INTERNAL_ERROR", e));
          }
        })
      );

      return await CreatorRuntime.runPromise(program);
    } catch (error) {
      return fail("Invalid request parameters", 400, "VALIDATION_ERROR", error);
    }
  }

  static async getStatus(userId: string) {
    const program = CreatorService.getCreatorStatusEffect(userId).pipe(
      Effect.map((creator) => ok({ creator })),
      Effect.catchAll((e: any) => {
        switch (e._tag) {
          case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", e.details));
          default: return Effect.succeed(fail(`Internal error: ${e}`, 500, "INTERNAL_ERROR", e));
        }
      })
    );

    return await CreatorRuntime.runPromise(program);
  }

  static async getSubmissions(userId: string) {
    const program = CreatorService.listCreatorSubmissionsEffect(userId).pipe(
      Effect.map((submissions) => ok({ submissions })),
      Effect.catchAll((e: any) => {
        switch (e._tag) {
          case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", e.details));
          default: return Effect.succeed(fail(`Internal error: ${e}`, 500, "INTERNAL_ERROR", e));
        }
      })
    );

    return await CreatorRuntime.runPromise(program);
  }

  static async submitMaterial(request: NextRequest, userId: string) {
    try {
      const body = await request.json();
      const parsed = Schema.decodeUnknownSync(SubmitMaterialSchema)(body);

      const program = CreatorService.submitCreatorMaterialEffect(userId, parsed).pipe(
        Effect.map((submission) => ok({ submission })),
        Effect.catchAll((e: any) => {
          switch (e._tag) {
            case "NotVerifiedCreatorError": return Effect.succeed(fail(e.message, 403, "FORBIDDEN", e.details));
            case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", e.details));
            default: return Effect.succeed(fail(`Internal error: ${e}`, 500, "INTERNAL_ERROR", e));
          }
        })
      );

      return await CreatorRuntime.runPromise(program);
    } catch (error) {
      return fail("Invalid request parameters", 400, "VALIDATION_ERROR", error);
    }
  }

  static async getEarnings(userId: string) {
    const program = CreatorService.getCreatorEarningsEffect(userId).pipe(
      Effect.map((data) => ok(data)),
      Effect.catchAll((e: any) => {
        switch (e._tag) {
          case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", e.details));
          default: return Effect.succeed(fail(`Internal error: ${e}`, 500, "INTERNAL_ERROR", e));
        }
      })
    );

    return await CreatorRuntime.runPromise(program);
  }

  static async requestWithdrawal(request: NextRequest, userId: string) {
    try {
      const body = await request.json();
      const parsed = Schema.decodeUnknownSync(RequestWithdrawalSchema)(body);

      const program = CreatorService.requestWithdrawalEffect(userId, parsed.amountPaise).pipe(
        Effect.map((withdrawal) => ok({ withdrawal })),
        Effect.catchAll((e: any) => {
          switch (e._tag) {
            case "MinimumWithdrawalError": return Effect.succeed(fail(e.message, 400, "VALIDATION_ERROR", e.details));
            case "InsufficientCreatorBalanceError": return Effect.succeed(fail(e.message, 400, "INSUFFICIENT_BALANCE", e.details));
            case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", e.details));
            default: return Effect.succeed(fail(`Internal error: ${e}`, 500, "INTERNAL_ERROR", e));
          }
        })
      );

      return await CreatorRuntime.runPromise(program);
    } catch (error) {
      return fail("Invalid request parameters", 400, "VALIDATION_ERROR", error);
    }
  }
}
