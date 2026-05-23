import { NextRequest } from "next/server";
import { Effect, Layer, ManagedRuntime } from "effect";
import { DatabaseLive } from "@/src/common/prisma.server";
import { RedisLive } from "@/src/common/redis.server";
import { ok, fail } from "@/src/common/http";
import * as OnboardingService from "./onboardingService.server";

export const OnboardingRuntime = ManagedRuntime.make(Layer.merge(DatabaseLive, RedisLive));

export class OnboardingController {
  static async getProgress(userId: string) {
    const program = OnboardingService.getOnboardingProgressEffect(userId).pipe(
      Effect.map((res) => ok(res)),
      Effect.catchAll((e) => Effect.succeed(fail("Failed to fetch onboarding progress", 500, "INTERNAL_ERROR", e)))
    );
    return await OnboardingRuntime.runPromise(program);
  }

  static async saveStep(request: NextRequest, userId: string, step: number) {
    try {
      const body = await request.json();
      const program = OnboardingService.saveOnboardingStepEffect(userId, step, body).pipe(
        Effect.map(() => ok({ success: true })),
        Effect.catchAll((e) => {
          switch (e._tag) {
            case "OnboardingValidationError": return Effect.succeed(fail(e.message, 400, "VALIDATION_ERROR", e.details));
            case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", e.details));
            default: return Effect.succeed(fail(`Internal error: ${e}`, 500, "INTERNAL_ERROR", e));
          }
        })
      );
      return await OnboardingRuntime.runPromise(program);
    } catch (error) {
      return fail("Invalid request payload", 400, "VALIDATION_ERROR", error);
    }
  }

  static async complete(userId: string, idempotencyKey?: string) {
    const program = OnboardingService.completeOnboardingEffect(userId, idempotencyKey).pipe(
      Effect.map((res) => ok(res)),
      Effect.catchAll((e) => {
        const err = e as { _tag?: string; message?: string; details?: unknown };
        switch (err._tag) {
          case "OnboardingValidationError": return Effect.succeed(fail(err.message || "Validation error", 400, "VALIDATION_ERROR", err.details));
          case "OnboardingConflictError": return Effect.succeed(fail(err.message || "Conflict", 409, "CONFLICT", err.details));
          case "OnboardingLockError": return Effect.succeed(fail(err.message || "Locked", 409, "LOCKED", err.details));
          case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", err.details));
          default: return Effect.succeed(fail(`Internal error`, 500, "INTERNAL_ERROR", e));
        }
      })
    );
    return await OnboardingRuntime.runPromise(program);
  }
}
