import { Effect, Layer, ManagedRuntime } from "effect";
import { Schema } from "@effect/schema";
import { NextRequest } from "next/server";
import { DatabaseLive } from "@/src/common/prisma.server";
import { RedisLive } from "@/src/common/redis.server";
import { ok, fail } from "@/src/common/http";
import * as LeaderboardService from "./leaderboardService.server";
import { GetLeaderboardQuerySchema } from "./leaderboardSchema";

const LeaderboardRuntime = ManagedRuntime.make(
  Layer.merge(DatabaseLive, RedisLive)
);

export class LeaderboardController {
  /**
   * GET /api/leaderboard?examId=...&period=weekly&limit=50&userId=...
   */
  static async getLeaderboard(request: NextRequest) {
    const { searchParams } = request.nextUrl;

    const examIdVal = searchParams.get("examId") ?? "";
    const periodVal = searchParams.get("period");
    const limitVal = searchParams.get("limit");
    const userIdVal = searchParams.get("userId");

    const rawQuery: Record<string, unknown> = { examId: examIdVal };
    if (periodVal !== null) rawQuery["period"] = periodVal;
    if (limitVal !== null) rawQuery["limit"] = Number(limitVal);
    if (userIdVal !== null) rawQuery["userId"] = userIdVal;

    const decodeResult = Schema.decodeUnknownEither(GetLeaderboardQuerySchema)(rawQuery);

    if (decodeResult._tag === "Left") {
      return fail("Invalid query parameters", 400, "VALIDATION_ERROR", decodeResult.left.message);
    }

    const query = decodeResult.right;

    const program = LeaderboardService.getLeaderboardEffect(query).pipe(
      Effect.map((data) => ok(data)),
      Effect.catchAll((e) => {
        switch (e._tag) {
          case "LeaderboardNotFoundError":
            return Effect.succeed(fail(e.message, 404, "NOT_FOUND"));
          case "DatabaseError":
            return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", e.details));
          case "CacheError":
            return Effect.succeed(fail("Cache error", 500, "INTERNAL_ERROR", e.details));
          default:
            return Effect.succeed(fail("Internal server error", 500, "INTERNAL_ERROR"));
        }
      })
    );

    return LeaderboardRuntime.runPromise(program);
  }
}
