import { NextRequest } from "next/server";
import { Effect, Layer, ManagedRuntime } from "effect";
import { Schema } from "@effect/schema";
import { DatabaseLive } from "@/src/common/prisma.server";
import { RedisLive } from "@/src/common/redis.server";
import { ok, fail } from "@/src/common/http";
import * as CreatorService from "./creatorService.server";
import { ApplyCreatorSchema, SubmitMaterialSchema, RequestWithdrawalSchema, SubmitMaterialType } from "@ranko/shared";
import DOMPurify from 'isomorphic-dompurify';

export const CreatorRuntime = ManagedRuntime.make(Layer.merge(DatabaseLive, RedisLive));

export class CreatorController {
  static async apply(request: NextRequest, userId: string) {
    try {
      const body = await request.json();
      const parsed = Schema.decodeUnknownSync(ApplyCreatorSchema)(body);
      const cleanBio = DOMPurify.sanitize(parsed.bio);

      const program = CreatorService.applyAsCreatorEffect(userId, cleanBio).pipe(
        Effect.map((creator) => ok({ creator })),
        Effect.catchAll((e) => {
          const err = e as { _tag?: string; message?: string; details?: unknown };
          switch (err._tag) {
            case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", err.details));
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
      Effect.catchAll((e) => {
        const err = e as { _tag?: string; message?: string; details?: unknown };
        switch (err._tag) {
          case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", err.details));
          default: return Effect.succeed(fail(`Internal error: ${e}`, 500, "INTERNAL_ERROR", e));
        }
      })
    );

    return await CreatorRuntime.runPromise(program);
  }

  static async getSubmissions(userId: string) {
    const program = CreatorService.listCreatorSubmissionsEffect(userId).pipe(
      Effect.map((submissions) => ok({ submissions })),
      Effect.catchAll((e) => {
        const err = e as { _tag?: string; message?: string; details?: unknown };
        switch (err._tag) {
          case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", err.details));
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
      
      const cleanParsed = {
        ...parsed,
        titleTa: DOMPurify.sanitize(parsed.titleTa),
        titleEn: parsed.titleEn ? DOMPurify.sanitize(parsed.titleEn) : undefined,
      };

      const program = CreatorService.submitCreatorMaterialEffect(userId, cleanParsed as SubmitMaterialType).pipe(
        Effect.map((submission) => ok({ submission })),
        Effect.catchAll((e) => {
          const err = e as { _tag?: string; message?: string; details?: unknown };
          switch (err._tag) {
            case "NotVerifiedCreatorError": return Effect.succeed(fail(err.message || "Forbidden", 403, "FORBIDDEN"));
            case "DuplicateMaterialError": return Effect.succeed(fail(err.message || "Duplicate material", 409, "CONFLICT"));
            case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", err.details));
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
      Effect.catchAll((e) => {
        const err = e as { _tag?: string; message?: string; details?: unknown };
        switch (err._tag) {
          case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", err.details));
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
        Effect.catchAll((e) => {
          const err = e as { _tag?: string; message?: string; details?: unknown };
          switch (err._tag) {
            case "MinimumWithdrawalError": return Effect.succeed(fail(err.message || "Invalid amount", 400, "VALIDATION_ERROR"));
            case "InsufficientCreatorBalanceError": return Effect.succeed(fail(err.message || "Insufficient balance", 400, "INSUFFICIENT_BALANCE"));
            case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", err.details));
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
