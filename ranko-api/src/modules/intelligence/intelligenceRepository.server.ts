import { Effect } from "effect";
import { Prisma } from "@prisma/client";
import { DatabaseError } from "@/src/common/errors";

export const getAllConceptMasteriesTx = (tx: Prisma.TransactionClient) =>
  Effect.tryPromise({
    try: () => tx.conceptMastery.findMany(),
    catch: (e) => new DatabaseError({ message: "Failed to fetch concept masteries", details: e }),
  });

export const upsertRevisionQueueTx = (
  tx: Prisma.TransactionClient,
  userId: string,
  topicId: string,
  intervalDays: number,
  easeFactor: number,
  nextReviewAt: Date
) =>
  Effect.tryPromise({
    try: () =>
      tx.$executeRaw`
        INSERT INTO revision_queue (user_id, topic_id, interval_days, ease_factor, next_review_at, updated_at)
        VALUES (${userId}::UUID, ${topicId}::UUID, ${intervalDays}, ${easeFactor}, ${nextReviewAt}, NOW())
        ON CONFLICT (user_id, topic_id) DO UPDATE SET
          interval_days = ${intervalDays},
          ease_factor = ${easeFactor},
          next_review_at = ${nextReviewAt},
          updated_at = NOW()
      `,
    catch: (e) => new DatabaseError({ message: "Failed to upsert revision queue", details: e }),
  });

export const createRecommendationTx = (
  tx: Prisma.TransactionClient,
  userId: string,
  type: "material" | "test" | "revision" | "weak_topic",
  targetId: string,
  priorityScore: number,
  reason: string,
  expiresAt: Date
) =>
  Effect.tryPromise({
    try: () =>
      tx.recommendation.create({
        data: {
          userId,
          type,
          targetId,
          priorityScore,
          reason,
          expiresAt,
        },
      }),
    catch: (e) => new DatabaseError({ message: "Failed to create recommendation", details: e }),
  });

export const getDashboardIntelligenceTx = (tx: Prisma.TransactionClient, userId: string) =>
  Effect.tryPromise({
    try: async () => {
      const recommendations = await tx.recommendation.findMany({
        where: { userId, isDismissed: false, expiresAt: { gt: new Date() } },
        orderBy: { priorityScore: "desc" },
        take: 5,
      });

      const weakConcepts = await tx.conceptMastery.findMany({
        where: { userId, masteryScore: { lt: 50 } },
        include: { topic: { select: { id: true, nameTa: true, nameEn: true } } },
        orderBy: { masteryScore: "asc" },
        take: 3,
      });

      const user = await tx.user.findUnique({
        where: { id: userId },
        select: { burnoutScore: true, testReadiness: true },
      });

      const dueRevisions = await tx.revisionQueue.count({
        where: { userId, nextReviewAt: { lte: new Date() } },
      });

      return {
        recommendations,
        weakConcepts,
        burnoutScore: Number(user?.burnoutScore ?? 0),
        testReadiness: Number(user?.testReadiness ?? 0),
        dueRevisions,
      };
    },
    catch: (e) => new DatabaseError({ message: "Failed to fetch dashboard intelligence", details: e }),
  });
