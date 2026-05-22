import { Effect } from "effect";
import { Database, withDb } from "@/src/common/prisma.server";
import { DatabaseError } from "@/src/common/errors";
import { LeaderboardEntryDto, LeaderboardPeriod } from "./leaderboardSchema";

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
): Effect.Effect<LeaderboardEntryDto[], DatabaseError, Database> =>
  withDb(async (db) => {
    const scoreField = periodToScoreField(period);

    const rows = await db.leaderboardProfile.findMany({
      where: { examId, isVisible: true, [scoreField]: { gt: 0 } },
      orderBy: { [scoreField]: "desc" },
      take: limit,
      include: {
        user: { select: { fullName: true, profilePictureUrl: true } },
      },
    }) as LeaderboardRow[];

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
): Effect.Effect<number | null, DatabaseError, Database> =>
  withDb(async (db) => {
    const scoreField = periodToScoreField(period);

    const userProfile = await db.leaderboardProfile.findUnique({
      where: { userId_examId: { userId, examId } },
      select: { [scoreField]: true },
    }) as Pick<LeaderboardRow, typeof scoreField> | null;

    if (!userProfile) return null;

    const userScore = userProfile[scoreField];
    if (userScore === 0) return null;

    // Count users ranked above this one
    const aboveCount = await db.leaderboardProfile.count({
      where: {
        examId,
        isVisible: true,
        [scoreField]: { gt: userScore },
      },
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
): Effect.Effect<void, DatabaseError, Database> =>
  withDb(async (db) => {
    const scoreField = periodToScoreField(period);

    await db.leaderboardProfile.upsert({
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
    });
  });
