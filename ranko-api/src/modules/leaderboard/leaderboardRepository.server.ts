import { Effect } from "effect";
import { Database, withDb } from "@/src/common/prisma.server";
import { DatabaseError } from "@/src/common/errors";
import { LeaderboardEntryDto, LeaderboardPeriod } from "./leaderboardSchema";
import { withRedis, RedisService } from "@/src/common/redis.server";

// ─── Raw DB row type from Prisma join ─────────────────────────────────────────
interface LeaderboardRow {
  id: string;
  userId: string;
  examId: string;
  displayName: string | null;
  avatarUrl: string | null;
  isVisible: boolean;
  dailyScore: number;
  weeklyScore: number;
  monthlyScore: number;
  allTimeScore: number;
  user: {
    fullName: string | null;
    profilePictureUrl: string | null;
  };
}

// ─── Field selector per period ────────────────────────────────────────────────
const periodToScoreField = (period: LeaderboardPeriod): keyof Pick<LeaderboardRow, "dailyScore" | "weeklyScore" | "monthlyScore" | "allTimeScore"> => {
  switch (period) {
    case "daily": return "dailyScore";
    case "weekly": return "weeklyScore";
    case "monthly": return "monthlyScore";
    case "all_time": return "allTimeScore";
  }
};

// ─── Row → Domain Entity ──────────────────────────────────────────────────────
const normalizeEntry = (row: LeaderboardRow, rank: number, period: LeaderboardPeriod): LeaderboardEntryDto => ({
  rank,
  userId: row.userId,
  displayName: row.displayName ?? row.user.fullName ?? null,
  avatarUrl: row.avatarUrl ?? row.user.profilePictureUrl ?? null,
  score: row[periodToScoreField(period)],
  isVisible: row.isVisible,
});

// ─── Repository Functions ─────────────────────────────────────────────────────

export const getLeaderboardEntries = (
  examId: string,
  period: LeaderboardPeriod,
  limit: number
): Effect.Effect<LeaderboardEntryDto[], DatabaseError, Database | RedisService> =>
  Effect.gen(function* () {
    const redisKey = `leaderboard:${period}:${examId}`;
    
    // Attempt to fetch from Redis first
    const redisScores = yield* withRedis((redis) =>
      redis.zrevrange(redisKey, 0, limit - 1, "WITHSCORES")
    ).pipe(Effect.mapError(e => new DatabaseError({ message: "Redis error", details: e })));

    let rows: LeaderboardRow[] = [];

    // If Redis has data, hydrate from DB in one bulk query
    if (redisScores.length > 0) {
      const db = yield* Database;
      const userIds: string[] = [];
      const scoreMap = new Map<string, number>();

      for (let i = 0; i < redisScores.length; i += 2) {
        const uid = redisScores[i];
        const scrStr = redisScores[i + 1];
        if (uid && scrStr) {
          userIds.push(uid);
          scoreMap.set(uid, parseInt(scrStr, 10));
        }
      }

      const scoreField = periodToScoreField(period);
      const unsortedRows = (yield* Effect.tryPromise({
        try: () => db.leaderboardProfile.findMany({
          where: { examId, userId: { in: userIds }, isVisible: true },
          include: { user: { select: { fullName: true, profilePictureUrl: true } } },
        }),
        catch: (e) => new DatabaseError({ message: "DB Error", details: e })
      })) as LeaderboardRow[];

      // Sort rows exactly as they appeared in Redis
      rows = userIds
        .map(uid => unsortedRows.find(r => r.userId === uid))
        .filter((r): r is LeaderboardRow => r !== undefined);

      // We rely on DB visibility check. If someone toggles visibility off,
      // they might still be in Redis until the next cron, but they'll be filtered here.
    } else {
      // Fallback to purely PostgreSQL
      const db = yield* Database;
      const scoreField = periodToScoreField(period);

      rows = (yield* Effect.tryPromise({
        try: () => db.leaderboardProfile.findMany({
          where: { examId, isVisible: true, [scoreField]: { gt: 0 } },
          orderBy: { [scoreField]: "desc" },
          take: limit,
          include: {
            user: { select: { fullName: true, profilePictureUrl: true } },
          },
        }),
        catch: (e) => new DatabaseError({ message: "DB Error", details: e })
      })) as LeaderboardRow[];
    }

    return rows.map((row, idx) => normalizeEntry(row, idx + 1, period));
  });

export const getLeaderboardTotal = (
  examId: string,
  period: LeaderboardPeriod
): Effect.Effect<number, DatabaseError, Database> =>
  withDb(async (db) => {
    const scoreField = periodToScoreField(period);
    return db.leaderboardProfile.count({
      where: { examId, isVisible: true, [scoreField]: { gt: 0 } },
    });
  });

export const getUserRank = (
  userId: string,
  examId: string,
  period: LeaderboardPeriod
): Effect.Effect<number | null, DatabaseError, Database | RedisService> =>
  Effect.gen(function* () {
    const redisKey = `leaderboard:${period}:${examId}`;
    
    // Attempt ZREVRANK (0-indexed)
    const redisRank = yield* withRedis((redis) => redis.zrevrank(redisKey, userId)).pipe(Effect.mapError(e => new DatabaseError({ message: "Redis error", details: e })));
    if (redisRank !== null) {
      return redisRank + 1; // 1-indexed
    }

    // Fallback to PostgreSQL
    const db = yield* Database;
    const scoreField = periodToScoreField(period);

    const userProfile = (yield* Effect.tryPromise({
      try: () => db.leaderboardProfile.findUnique({
        where: { userId_examId: { userId, examId } },
        select: { [scoreField]: true },
      }),
      catch: (e) => new DatabaseError({ message: "DB Error", details: e })
    })) as Pick<LeaderboardRow, typeof scoreField> | null;

    if (!userProfile) return null;

    const userScore = userProfile[scoreField];
    if (userScore === 0) return null;

    // Count users ranked above this one
    const aboveCount = yield* Effect.tryPromise({
      try: () => db.leaderboardProfile.count({
        where: {
          examId,
          isVisible: true,
          [scoreField]: { gt: userScore },
        },
      }),
      catch: (e) => new DatabaseError({ message: "DB Error", details: e })
    });

    return aboveCount + 1;
  });

export const ensureLeaderboardProfile = (
  userId: string,
  examId: string,
  displayName: string | null
): Effect.Effect<void, DatabaseError, Database> =>
  withDb(async (db) => {
    await db.leaderboardProfile.upsert({
      where: { userId_examId: { userId, examId } },
      create: { userId, examId, displayName },
      update: {},
    });
  });

export const updateScores = (
  userId: string,
  examId: string,
  scoreIncrement: number,
  period: LeaderboardPeriod
): Effect.Effect<void, DatabaseError, Database | RedisService> =>
  Effect.gen(function* () {
    const db = yield* Database;
    const scoreField = periodToScoreField(period);

    const updated = yield* Effect.tryPromise({
      try: () => db.leaderboardProfile.upsert({
        where: { userId_examId: { userId, examId } },
        create: {
          userId,
          examId,
          [scoreField]: scoreIncrement,
          allTimeScore: scoreIncrement,
        },
        update: {
          [scoreField]: { increment: scoreIncrement },
          allTimeScore: { increment: scoreIncrement },
          updatedAt: new Date(),
        },
      }),
      catch: (e) => new DatabaseError({ message: "DB Error", details: e })
    });

    // Mirror to Redis
    const redisKey = `leaderboard:${period}:${examId}`;
    const newScore = updated[scoreField];

    if (updated.isVisible) {
      yield* withRedis((redis) => redis.zadd(redisKey, newScore, userId)).pipe(Effect.mapError(e => new DatabaseError({ message: "Redis Error", details: e })));
    } else {
      yield* withRedis((redis) => redis.zrem(redisKey, userId)).pipe(Effect.mapError(e => new DatabaseError({ message: "Redis Error", details: e })));
    }
  });
