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
      Effect.catchAll((e: any) => Effect.succeed(fail("Failed to fetch onboarding progress", 500, "INTERNAL_ERROR", e)))
    );
    return await OnboardingRuntime.runPromise(program);
  }

  static async saveStep(request: NextRequest, userId: string, step: number) {
    try {
      const body = await request.json();
      const program = OnboardingService.saveOnboardingStepEffect(userId, step, body).pipe(
        Effect.map(() => ok({ success: true })),
        Effect.catchAll((e: any) => {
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

  static async complete(userId: string) {
    const program = OnboardingService.completeOnboardingEffect(userId).pipe(
      Effect.map((res) => ok(res)),
      Effect.catchAll((e: any) => {
        switch (e._tag) {
          case "OnboardingValidationError": return Effect.succeed(fail(e.message, 400, "VALIDATION_ERROR", e.details));
          case "OnboardingConflictError": return Effect.succeed(fail(e.message, 409, "CONFLICT", e.details));
          case "OnboardingLockError": return Effect.succeed(fail(e.message, 409, "LOCKED", e.details));
          case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", e.details));
          default: return Effect.succeed(fail(`Internal error: ${e}`, 500, "INTERNAL_ERROR", e));
        }
      })
    );
    return await OnboardingRuntime.runPromise(program);
  }
}
