import { NextRequest } from "next/server";
import { Effect, Layer, ManagedRuntime } from "effect";
import { Schema } from "@effect/schema";
import { DatabaseLive } from "@/src/common/prisma.server";
import { RedisLive } from "@/src/common/redis.server";
import { ok, fail } from "@/src/common/http";
import * as TestsService from "./testsService.server";
import { GenerateTestSessionSchema, SyncAnswerSchema, SubmitTestSchema } from "./testsSchema";

export const TestsRuntime = ManagedRuntime.make(Layer.merge(DatabaseLive, RedisLive));

export class TestsController {
  static async generateSession(request: NextRequest, userId: string) {
    try {
      const body = await request.json();
      const parsed = Schema.decodeUnknownSync(GenerateTestSessionSchema)(body);

      const ipAddress = request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip") ?? undefined;
      const tabFingerprint = request.headers.get("x-tab-id") ?? undefined;

      const program = TestsService.generateTestSessionEffect(userId, parsed, { ipAddress, tabFingerprint }).pipe(
        Effect.map((sessionId) => ok({ sessionId })),
        Effect.catchAll((e: any) => {
          switch (e._tag) {
            case "TargetExamRequiredError": return Effect.succeed(fail(e.message, 403, "FORBIDDEN", e.details));
            case "NoQuestionsAvailableError": return Effect.succeed(fail(e.message, 404, "NO_QUESTIONS", e.details));
            case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", e.details));
            case "CacheError": return Effect.succeed(fail("Cache error", 500, "INTERNAL_ERROR", e.details));
            default: return Effect.succeed(fail(`Internal error: ${e}`, 500, "INTERNAL_ERROR", e));
          }
        })
      );

      return await TestsRuntime.runPromise(program);
    } catch (error) {
      return fail("Invalid request parameters", 400, "VALIDATION_ERROR", error);
    }
  }

  static async getSession(sessionId: string, userId: string) {
    const program = TestsService.getTestSessionEffect(sessionId, userId).pipe(
      Effect.map((session) => {
        if (!session) return fail("Test session not found", 404, "NOT_FOUND");
        return ok({ session });
      }),
      Effect.catchAll((e: any) => {
        switch (e._tag) {
          case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", e.details));
          case "CacheError": return Effect.succeed(fail("Cache error", 500, "INTERNAL_ERROR", e.details));
          default: return Effect.succeed(fail(`Internal error: ${e}`, 500, "INTERNAL_ERROR", e));
        }
      })
    );

    return await TestsRuntime.runPromise(program);
  }

  static async syncAnswer(request: NextRequest, sessionId: string, userId: string) {
    try {
      const body = await request.json();
      const parsed = Schema.decodeUnknownSync(SyncAnswerSchema)(body);

      const program = TestsService.syncAnswerEffect(sessionId, userId, parsed.questionId, parsed.selectedIndex).pipe(
        Effect.map(() => ok({ success: true })),
        Effect.catchAll((e: any) => {
          switch (e._tag) {
            case "TestSessionNotFoundError": return Effect.succeed(fail(e.message, 404, "NOT_FOUND", e.details));
            case "TestExpiredError": return Effect.succeed(fail(e.message, 410, "TEST_EXPIRED", e.details));
            case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", e.details));
            case "CacheError": return Effect.succeed(fail("Cache error", 500, "INTERNAL_ERROR", e.details));
            default: return Effect.succeed(fail(`Internal error: ${e}`, 500, "INTERNAL_ERROR", e));
          }
        })
      );

      return await TestsRuntime.runPromise(program);
    } catch (error) {
      return fail("Invalid request parameters", 400, "VALIDATION_ERROR", error);
    }
  }

  static async heartbeat(sessionId: string, userId: string) {
    const program = TestsService.heartbeatEffect(sessionId, userId).pipe(
      Effect.map(() => ok({ alive: true })),
      Effect.catchAll((e: any) => {
        switch (e._tag) {
          case "TestSessionNotFoundError": return Effect.succeed(fail(e.message, 404, "NOT_FOUND", e.details));
          case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", e.details));
          default: return Effect.succeed(fail(`Internal error: ${e}`, 500, "INTERNAL_ERROR", e));
        }
      })
    );

    return await TestsRuntime.runPromise(program);
  }

  static async submitTest(request: NextRequest, userId: string) {
    try {
      const body = await request.json();
      const parsed = Schema.decodeUnknownSync(SubmitTestSchema)(body);

      const program = TestsService.submitTestEffect(userId, parsed.sessionId, parsed.answers, parsed.elapsedSeconds).pipe(
        Effect.map((attemptId) => ok({ attemptId })),
        Effect.catchAll((e: any) => {
          switch (e._tag) {
            case "TestSessionNotFoundError": return Effect.succeed(fail(e.message, 404, "NOT_FOUND", e.details));
            case "TestAlreadySubmittedError": return Effect.succeed(fail(e.message, 409, "CONFLICT", e.details));
            case "TestExpiredError": return Effect.succeed(fail(e.message, 410, "TEST_EXPIRED", e.details));
            case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", e.details));
            case "CacheError": return Effect.succeed(fail("Cache error", 500, "INTERNAL_ERROR", e.details));
            default: return Effect.succeed(fail(`Internal error: ${e}`, 500, "INTERNAL_ERROR", e));
          }
        })
      );

      return await TestsRuntime.runPromise(program);
    } catch (error) {
      return fail("Invalid request parameters", 400, "VALIDATION_ERROR", error);
    }
  }

  static async getTestResults(sessionId: string, userId: string) {
    const program = TestsService.getTestResultsEffect(sessionId, userId).pipe(
      Effect.map((attempt) => ok({ attempt })),
      Effect.catchAll((e: any) => {
        switch (e._tag) {
          case "TestAttemptNotFoundError": return Effect.succeed(fail(e.message, 404, "NOT_FOUND", e.details));
          case "DatabaseError": return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", e.details));
          default: return Effect.succeed(fail(`Internal error: ${e}`, 500, "INTERNAL_ERROR", e));
        }
      })
    );

    return await TestsRuntime.runPromise(program);
  }
}
