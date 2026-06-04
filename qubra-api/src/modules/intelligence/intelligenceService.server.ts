import { Effect } from "effect";
import { withTransaction, withDb } from "@/src/common/prisma.server";
import * as Repo from "./intelligenceRepository.server";

export const calculateSpacedRepetitionEffect = () =>
  Effect.gen(function* () {
    const masteries = yield* withTransaction(async tx => await Effect.runPromise(Repo.getAllConceptMasteriesTx(tx)));

    for (const cm of masteries) {
      const q = Math.max(0, Math.min(5, Math.floor(Number(cm.masteryScore) / 20))); // scale 0-100 to 0-5
      
      let easeFactor = Number(cm.decayFactor);
      let interval = 1;

      if (q >= 3) {
        // SM-2 calculations
        easeFactor = easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
        if (easeFactor < 1.3) easeFactor = 1.3;

        // Simplified interval calculation based on ease factor
        interval = Math.ceil(interval * easeFactor);
      } else {
        easeFactor = Math.max(1.3, easeFactor - 0.2);
        interval = 1; // reset interval if failed
      }

      const nextReviewAt = new Date(Date.now() + interval * 24 * 60 * 60 * 1000);

      yield* withTransaction(async tx => await Effect.runPromise(Repo.upsertRevisionQueueTx(
        tx,
        cm.userId,
        cm.topicId,
        interval,
        easeFactor,
        nextReviewAt
      )));

      // If nextReviewAt is close (within 2 days), push a recommendation
      if (interval <= 2 || q < 3) {
        const expiresAt = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
        yield* withTransaction(async tx => await Effect.runPromise(Repo.createRecommendationTx(
          tx,
          cm.userId,
          "weak_topic",
          cm.topicId,
          (5 - q) * 20, // priority score inverse to mastery
          "Algorithm detected you need to revise this topic to prevent forgetting.",
          expiresAt
        )));
      }
    }
  });

export const getIntelligenceDashboardEffect = (userId: string) =>
  Effect.gen(function* () {
    return yield* withTransaction(async tx => await Effect.runPromise(Repo.getDashboardIntelligenceTx(tx, userId)));
  });
