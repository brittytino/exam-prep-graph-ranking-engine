import { Effect, pipe } from "effect";
import { getCache, setCache, delCache } from "@/src/common/redis.server";
import { Database } from "@/src/common/prisma.server";
import { RedisService } from "@/src/common/redis.server";
import { DatabaseError, CacheError } from "@/src/common/errors";
import { LeaderboardConsistencyError, LeaderboardNotFoundError } from "./leaderboardErrors";
import * as Repo from "./leaderboardRepository.server";
import { GetLeaderboardQueryDto, LeaderboardResponseDto, LeaderboardPeriod } from "./leaderboardSchema";

// ─── Cache key helpers ────────────────────────────────────────────────────────
const leaderboardCacheKey = (examId: string, period: LeaderboardPeriod, limit: number) =>
  `leaderboard:v2:${examId}:${period}:${limit}`;

const LEADERBOARD_TTL = 60; // 60 seconds — allows exam-day freshness

// ─── Service: Get Leaderboard ─────────────────────────────────────────────────
export const getLeaderboardEffect = (
  query: GetLeaderboardQueryDto
): Effect.Effect<LeaderboardResponseDto, DatabaseError | CacheError | LeaderboardNotFoundError, Database | RedisService> =>
  Effect.gen(function* () {
    const cacheKey = leaderboardCacheKey(query.examId, query.period, query.limit);

    // 1. Try typed cache read (graceful degradation on miss/error)
    const cached = yield* getCache(cacheKey).pipe(
      Effect.catchAll(() => Effect.succeed(null))
    );

    if (cached !== null) {
      const parsed = JSON.parse(cached) as LeaderboardResponseDto;
      if (query.userId) {
        const myRank = parsed.entries.findIndex((e) => e.userId === query.userId);
        return { ...parsed, myRank: myRank >= 0 ? myRank + 1 : undefined };
      }
      return parsed;
    }

    // 2. Fetch from DB
    const [entries, total] = yield* Effect.all([
      Repo.getLeaderboardEntries(query.examId, query.period, query.limit),
      Repo.getLeaderboardTotal(query.examId, query.period),
    ]);

    // 3. Determine requesting user's rank if userId supplied
    const myRank: number | undefined = query.userId
      ? (yield* Repo.getUserRank(query.userId, query.examId, query.period).pipe(
          Effect.map((rank) => rank ?? undefined)
        ))
      : undefined;

    const response: LeaderboardResponseDto = {
      examId: query.examId,
      period: query.period,
      entries,
      myRank,
      total,
    };

    // 4. Write to cache (graceful — never fail the response on cache errors)
    yield* setCache(cacheKey, JSON.stringify(response), LEADERBOARD_TTL).pipe(
      Effect.catchAll(() => Effect.succeed("OK" as const))
    );

    return response;
  });

// ─── Service: Update User Score ───────────────────────────────────────────────
// Called by tests/service after a test is submitted with scored results.
export const incrementLeaderboardScoreEffect = (
  userId: string,
  examId: string,
  scoreIncrement: number
): Effect.Effect<void, DatabaseError | LeaderboardConsistencyError, Database | RedisService> =>
  Effect.gen(function* () {
    if (scoreIncrement < 0) {
      return yield* Effect.fail(
        new LeaderboardConsistencyError({ message: "Score increment must be non-negative" })
      );
    }

    // Update all periods atomically
    yield* pipe(
      Repo.updateScores(userId, examId, scoreIncrement, "daily"),
      Effect.flatMap(() => Repo.updateScores(userId, examId, scoreIncrement, "weekly")),
      Effect.flatMap(() => Repo.updateScores(userId, examId, scoreIncrement, "monthly")),
      Effect.flatMap(() => Repo.updateScores(userId, examId, scoreIncrement, "all_time"))
    );

    // Invalidate cached leaderboard for this exam across all periods / common limits
    const periods: LeaderboardPeriod[] = ["daily", "weekly", "monthly", "all_time"];
    const commonLimits = [20, 50, 100];

    yield* Effect.all(
      periods.flatMap((period) =>
        commonLimits.map((lim) =>
          delCache(leaderboardCacheKey(examId, period, lim)).pipe(
            Effect.catchAll(() => Effect.succeed(0))
          )
        )
      ),
      { concurrency: "unbounded" }
    );
  });
