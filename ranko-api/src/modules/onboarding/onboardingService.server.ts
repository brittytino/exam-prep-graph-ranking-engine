import { Effect } from "effect";
import { withDb, withTransaction } from "@/src/common/prisma.server";
import * as Repo from "./onboardingRepository.server";
import { RedisService } from "@/src/common/redis.server";
import { OnboardingLockError, OnboardingValidationError, OnboardingConflictError } from "./onboardingErrors";
import { DatabaseError } from "@/src/common/errors";
import { Step1Schema, Step2Schema, Step3Schema, Step4Schema } from "./onboardingSchema";
import { Schema } from "@effect/schema";
import { env } from "@/src/config/env";
import { nanoid } from "nanoid";

export const getOnboardingProgressEffect = (userId: string) =>
  withDb(db => Effect.runPromise(Repo.getOnboardingProgressTx(db, userId))).pipe(
    Effect.map((progress) => {
      if (!progress) {
        return { stepCompleted: 0, isCompleted: false, steps: { step1: null, step2: null, step3: null, step4: null } };
      }
      return {
        stepCompleted: progress.stepCompleted,
        isCompleted: !!progress.completedAt,
        steps: { step1: progress.step1Data, step2: progress.step2Data, step3: progress.step3Data, step4: progress.step4Data }
      };
    })
  );

export const saveOnboardingStepEffect = (userId: string, step: number, data: unknown) =>
  Effect.gen(function* (_) {
    let validatedData: unknown;
    switch (step) {
      case 1: validatedData = yield* Schema.decodeUnknown(Step1Schema)(data); break;
      case 2: validatedData = yield* Schema.decodeUnknown(Step2Schema)(data); break;
      case 3: validatedData = yield* Schema.decodeUnknown(Step3Schema)(data); break;
      case 4: validatedData = yield* Schema.decodeUnknown(Step4Schema)(data); break;
      default: return yield* Effect.fail(new OnboardingValidationError({ message: "Invalid onboarding step" }));
    }

    const fieldMap: Record<number, string> = { 1: 'step1Data', 2: 'step2Data', 3: 'step3Data', 4: 'step4Data' };
    const fieldName = fieldMap[step] as string;
    
    yield* withDb(db => Effect.runPromise(Repo.saveOnboardingStepTx(db, userId, step, fieldName, validatedData)));
  }).pipe(
    Effect.catchAll((e) => {
      if (typeof e === "object" && e !== null && "_tag" in e && e._tag === "ParseError") return Effect.fail(new OnboardingValidationError({ message: "Validation failed", details: e }));
      return Effect.fail(e);
    })
  );

export const completeOnboardingEffect = (userId: string, idempotencyKey?: string) =>
  Effect.gen(function* (_) {
    const redis = yield* RedisService;
    const lockKey = `onboarding:lock:${userId}`;
    const lockValue = Math.random().toString(36);

    const acquired = yield* Effect.tryPromise(() => redis.set(lockKey, lockValue, 'EX', 30, 'NX'));
    if (!acquired) {
      return yield* Effect.fail(new OnboardingLockError({ message: "Onboarding completion is already in progress" }));
    }

    try {
      const progress = yield* withDb(db => Effect.runPromise(Repo.getOnboardingProgressTx(db, userId)));
      if (!progress?.step1Data || !progress?.step2Data || !progress?.step3Data) {
        return yield* Effect.fail(new OnboardingValidationError({ message: "Complete all onboarding steps before finishing" }));
      }

      const step1 = yield* Schema.decodeUnknown(Step1Schema)(progress.step1Data);
      const step2 = yield* Schema.decodeUnknown(Step2Schema)(progress.step2Data);
      const step3 = yield* Schema.decodeUnknown(Step3Schema)(progress.step3Data);

      const nanoidStr = nanoid(8).toUpperCase();
      const bonusPaise = env.ONBOARDING_WALLET_BONUS_PAISE;

      const txEffect = withTransaction<{ alreadyCompleted: boolean; referralCode: string; referralId?: string | null }, DatabaseError>((tx) =>
        Effect.runPromise(Repo.completeOnboardingDbTx(tx, userId, step1, step2, step3, bonusPaise, nanoidStr))
      );
      
      const result = yield* txEffect.pipe(
        Effect.catchAll((e): Effect.Effect<never, DatabaseError | OnboardingConflictError, never> => {
          if (e.message === "USERNAME_CONFLICT") return Effect.fail(new OnboardingConflictError({ message: "Username already taken" }));
          if (e.message === "REFERRAL_CODE_COLLISION") return Effect.fail(new OnboardingConflictError({ message: "Referral code collision, please try again" }));
          return Effect.fail(e);
        })
      );

      // Async enqueue emails logic skipped here for purity of Effect, 
      // but in real case we would yield* queue enqueue here or return it to controller.

      return {
        alreadyCompleted: result.alreadyCompleted,
        walletBonus: result.alreadyCompleted ? 0 : bonusPaise,
        referralCode: result.referralCode,
      };

    } finally {
      const val = yield* Effect.tryPromise(() => redis.get(lockKey));
      if (val === lockValue) {
        yield* Effect.tryPromise(() => redis.del(lockKey));
      }
    }
  }).pipe(
    Effect.catchAll((e) => {
      if (typeof e === "object" && e !== null && "_tag" in e && e._tag === "ParseError") return Effect.fail(new OnboardingValidationError({ message: "Validation failed on saved data", details: e }));
      return Effect.fail(e);
    })
  );
