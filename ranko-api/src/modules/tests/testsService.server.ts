import { Effect } from "effect";
import { Prisma } from "@prisma/client";
import { getRedis } from "@/src/common/redis";
import { withTransaction, withDb } from "@/src/common/prisma.server";
import { enqueueLeaderboardUpdate, enqueueStreakUpdate, enqueueReferralCredit } from "@/src/jobs/queues";
import * as Repo from "./testsRepository.server";
import { TargetExamRequiredError, NoQuestionsAvailableError, TestExpiredError, TestAlreadySubmittedError, TestSessionNotFoundError, TestAttemptNotFoundError, PaymentRequiredError } from "./testsErrors";

const ANSWER_CACHE_TTL_BUFFER = 1800; // 30 min after deadline
const SUBMISSION_GRACE_SECONDS = 30;

import { GenerateTestSessionType } from "@ranko/shared";

export const generateTestSessionEffect = (userId: string, config: GenerateTestSessionType, meta: { ipAddress?: string; tabFingerprint?: string }) =>
  Effect.gen(function* () {
    const durationMinutes = config.durationMinutes ?? (config.mode === "daily" ? 10 : config.mode === "mock" ? 120 : 30);
    
    if (config.mode !== "practice") {
      const targetExam = yield* withDb(db => Effect.runPromise(Repo.getUserTargetExamTx(db, userId, config.examId)));
      if (!targetExam) {
        return yield* Effect.fail(new TargetExamRequiredError({ message: "Exam not in your target list. Add it in settings first." }));
      }
    }

    if (config.mode === "mock") {
      const user = yield* withDb(async (db) => {
        const u = await db.user.findUnique({ where: { id: userId }, select: { createdAt: true } });
        const sub = await db.subscription.findFirst({
          where: { userId, status: "active", expiresAt: { gt: new Date() } }
        });
        return { u, sub };
      });
      
      const isDay1 = user.u && (new Date().getTime() - new Date(user.u.createdAt).getTime() < 24 * 60 * 60 * 1000);
      
      if (!isDay1 && !user.sub) {
        return yield* Effect.fail(new PaymentRequiredError({ message: "This is a premium test. Please upgrade to unlock." }));
      }
    }

    const redis = yield* Effect.sync(() => getRedis());
    const activeKey = `test:active:${userId}:${config.examId}:${config.mode}`;
    
    const existingSessionId = yield* Effect.tryPromise(() => redis.get(activeKey));

    if (existingSessionId) {
      const existing = yield* withDb(db => Effect.runPromise(Repo.getTestSession(db, existingSessionId, userId)));
      if (existing && existing.serverDeadline && new Date(existing.serverDeadline) > new Date()) {
        return existingSessionId;
      }
      yield* Effect.tryPromise(() => redis.del(activeKey));
    }

    const questionIds = yield* withDb(async (db) => {
      let rows: { id: string }[] = [];
      if (config.mode === "daily") {
        rows = await Effect.runPromise(Repo.getQuestionsForDailyTx(db, userId, config.examId, config.count));
      } else if (config.topicIds && config.topicIds.length > 0) {
        rows = await Effect.runPromise(Repo.getQuestionsByTopicsTx(db, config.examId, [...config.topicIds], config.count));
      } else {
        rows = await Effect.runPromise(Repo.getQuestionsRandomTx(db, config.examId, config.count));
      }
      return rows.map(r => r.id);
    });

    if (questionIds.length === 0) {
      return yield* Effect.fail(new NoQuestionsAvailableError({ message: "No questions available for this configuration" }));
    }

    const serverDeadline = new Date(Date.now() + durationMinutes * 60 * 1000);

    const session = yield* withTransaction(async (tx) => {
      const sess = await Effect.runPromise(Repo.createTestSessionTx(tx, {
        userId,
        examId: config.examId,
        mode: config.mode,
        language: config.language,
        totalQuestions: questionIds.length,
        durationMinutes,
        serverDeadline,
        tabFingerprint: meta.tabFingerprint ?? null,
        ipAddress: meta.ipAddress ?? null,
        status: "active",
        configJson: config as unknown as Prisma.InputJsonValue,
      }));

      const qRecords = await Effect.runPromise(Repo.fetchQuestionsTopicIdsTx(tx, questionIds));
      const topicMap = new Map(qRecords.map((q) => [q.id, q.topicId]));

      await Effect.runPromise(Repo.createTestSessionItemsTx(
        tx,
        questionIds.map((qId, idx) => ({
          sessionId: sess.id,
          questionId: qId,
          topicId: topicMap.get(qId) ?? "",
          sortOrder: idx + 1,
        }))
      ));

      return sess;
    });

    yield* Effect.tryPromise(() => redis.set(activeKey, session.id, "EX", durationMinutes * 60 + ANSWER_CACHE_TTL_BUFFER));

    return session.id;
  });

export const getTestSessionEffect = (sessionId: string, userId: string) =>
  Effect.gen(function* () {
    const session = yield* withDb(db => Effect.runPromise(Repo.getTestSession(db, sessionId, userId)));
    if (!session) return null;
    const remainingSeconds = session.serverDeadline
      ? Math.max(0, Math.floor((new Date(session.serverDeadline).getTime() - Date.now()) / 1000))
      : null;

    const redis = yield* Effect.sync(() => getRedis());
    const savedAnswers = yield* Effect.tryPromise(() => redis.hgetall(`test:answers:${sessionId}`));

    return {
      ...session,
      remainingSeconds,
      savedAnswers: savedAnswers ?? {},
    };
  });

export const syncAnswerEffect = (sessionId: string, userId: string, questionId: string, selectedIndex: number | null) =>
  Effect.gen(function* () {
    const session = yield* withDb(db => Effect.runPromise(Repo.getTestSession(db, sessionId, userId)));
    if (!session) return yield* Effect.fail(new TestSessionNotFoundError({ message: "Test session not found" }));

    if (session.serverDeadline && new Date(session.serverDeadline) < new Date()) {
      return yield* Effect.fail(new TestExpiredError({ message: "Test time has expired" }));
    }

    const redis = yield* Effect.sync(() => getRedis());
    const key = `test:answers:${sessionId}`;
    const value = selectedIndex === null ? "-1" : String(selectedIndex);

    yield* Effect.tryPromise(() => redis.hset(key, questionId, value));

    const existingTTL = yield* Effect.tryPromise(() => redis.ttl(key));
    if (existingTTL < 0 && session.serverDeadline) {
      const deadlineSecs = Math.floor(new Date(session.serverDeadline).getTime() / 1000);
      const ttl = deadlineSecs - Math.floor(Date.now() / 1000) + ANSWER_CACHE_TTL_BUFFER;
      if (ttl > 0) yield* Effect.tryPromise(() => redis.expire(key, ttl));
    }
  });

export const submitTestEffect = (userId: string, sessionId: string, clientAnswers: readonly { readonly questionId: string; readonly selectedIndex: number | null }[], elapsedSeconds: number) =>
  Effect.gen(function* () {
    const redis = yield* Effect.sync(() => getRedis());
    const redisAnswers = yield* Effect.tryPromise(() => redis.hgetall(`test:answers:${sessionId}`));

    const answerMap = new Map<string, number | null>();
    for (const a of clientAnswers) {
      answerMap.set(a.questionId, a.selectedIndex);
    }
    for (const [qId, val] of Object.entries(redisAnswers)) {
      const idx = parseInt(val, 10);
      answerMap.set(qId, idx === -1 ? null : idx);
    }

    const result = yield* withTransaction(async (tx) => {
      const rows = await Effect.runPromise(Repo.getSessionForUpdateTx(tx, sessionId, userId));
      const sessionRow = rows[0];

      if (!sessionRow) throw new TestSessionNotFoundError({ message: "Test session not found" });
      if (sessionRow.status === "submitted") throw new TestAlreadySubmittedError({ message: "Test already submitted" });
      if (sessionRow.status === "terminated") throw new TestAlreadySubmittedError({ message: "Test was terminated due to integrity violations" });

      if (sessionRow.server_deadline) {
        const graceDeadline = new Date(sessionRow.server_deadline.getTime() + SUBMISSION_GRACE_SECONDS * 1000);
        if (new Date() > graceDeadline) {
          throw new TestExpiredError({ message: "Submission deadline has passed" });
        }
      }

      const items = await Effect.runPromise(Repo.getSessionItemsWithAnswersTx(tx, sessionId));

      let totalScore = 0;
      let maxScore = 0;
      let correctCount = 0;
      let wrongCount = 0;
      let attemptedCount = 0;

      const answerDetails: {
        questionId: string;
        topicId: string;
        selectedIndex: number | null;
        correctIndex: number;
        isCorrect: boolean;
        marksAwarded: number;
      }[] = [];

      for (const item of items) {
        const q = item.question;
        const marks = Number(q.marks);
        const negMarks = Number(q.negativeMarks);
        maxScore += marks;

        const selected = answerMap.get(q.id) ?? null;
        const isCorrect = selected !== null && selected === q.answerIndex;

        let marksAwarded = 0;
        if (selected !== null) {
          attemptedCount++;
          if (isCorrect) {
            correctCount++;
            marksAwarded = marks;
            totalScore += marks;
          } else {
            wrongCount++;
            marksAwarded = -negMarks;
            totalScore -= negMarks;
          }
        }

        answerDetails.push({
          questionId: q.id,
          topicId: q.topicId ?? "",
          selectedIndex: selected,
          correctIndex: q.answerIndex,
          isCorrect,
          marksAwarded,
        });
      }

      const accuracy = attemptedCount > 0 ? (correctCount / attemptedCount) * 100 : 0;
      const percentileRows = await Effect.runPromise(Repo.getPercentileTx(tx, sessionRow.exam_id, totalScore));
      const percentile = percentileRows[0]?.percentile ?? 50;

      await Effect.runPromise(Repo.markSessionSubmittedTx(tx, sessionId));

      const attempt = await Effect.runPromise(Repo.createTestAttemptTx(tx, {
        sessionId,
        userId,
        examId: sessionRow.exam_id,
        score: totalScore,
        maxScore,
        attemptedCount,
        correctCount,
        wrongCount,
        elapsedSeconds,
        accuracy,
        percentile,
      }));

      await Effect.runPromise(Repo.createAttemptAnswersTx(tx, answerDetails.map((a) => ({
        attemptId: attempt.id,
        ...a
      }))));

      const topicGroups = new Map<string, { attempts: number; correct: number }>();
      for (const a of answerDetails) {
        if (!a.topicId) continue;
        const existing = topicGroups.get(a.topicId) ?? { attempts: 0, correct: 0 };
        existing.attempts++;
        if (a.isCorrect) existing.correct++;
        topicGroups.set(a.topicId, existing);
      }

      for (const [topicId, stats] of topicGroups) {
        await Effect.runPromise(Repo.upsertTopicStatsTx(tx, userId, sessionRow.exam_id, topicId, stats.attempts, stats.correct));
      }

      // Update Phase 4 ConceptMastery based on performance
      const avgTimePerQuestionMs = attemptedCount > 0 ? (elapsedSeconds * 1000) / attemptedCount : 0;
      for (const a of answerDetails) {
        if (!a.topicId || a.selectedIndex === null) continue;
        await Effect.runPromise(Repo.updateConceptMasteryTx(tx, userId, a.topicId, a.isCorrect, avgTimePerQuestionMs));
      }

      const scoreIncrement = Math.max(0, Math.round(accuracy));
      await Effect.runPromise(Repo.updateLeaderboardScoresTx(tx, userId, sessionRow.exam_id, scoreIncrement));

      let pendingReferralId: string | null = null;
      let pendingReferrerId: string | null = null;

      const referral = await Effect.runPromise(Repo.getPendingReferralTx(tx, userId));
      if (referral && referral.status === "pending") {
        const attemptCount = await Effect.runPromise(Repo.countTestAttemptsTx(tx, userId));
        if (attemptCount === 1) {
          pendingReferralId = referral.id;
          pendingReferrerId = referral.referrerId;
        }
      }

      return {
        attemptId: attempt.id,
        scoreIncrement,
        pendingReferralId,
        pendingReferrerId,
        examId: sessionRow.exam_id,
        mode: sessionRow.mode,
      };
    });

    yield* Effect.tryPromise(() => enqueueLeaderboardUpdate({
      examId: result.examId,
      userId,
      scoreIncrement: result.scoreIncrement,
      type: "weekly",
    }).catch(() => {}));

    yield* Effect.tryPromise(() => enqueueStreakUpdate({ userId, examId: result.examId }).catch(() => {}));

    if (result.pendingReferralId && result.pendingReferrerId) {
      yield* Effect.tryPromise(() => enqueueReferralCredit({
        referralId: result.pendingReferralId!,
        referrerId: result.pendingReferrerId!,
        refereeId: userId,
      }).catch(() => {}));
    }

    yield* Effect.tryPromise(() => redis.del(`test:answers:${sessionId}`).catch(() => {}));
    yield* Effect.tryPromise(() => redis.del(`test:active:${userId}:${result.examId}:${result.mode}`).catch(() => {}));

    return result.attemptId;
  });

export const getTestResultsEffect = (sessionId: string, userId: string) =>
  Effect.gen(function* () {
    const attempt = yield* withDb(db => Effect.runPromise(Repo.getTestResultsTx(db, sessionId, userId)));
    if (!attempt) return yield* Effect.fail(new TestAttemptNotFoundError({ message: "Test attempt not found" }));
    return attempt;
  });

export const heartbeatEffect = (sessionId: string, userId: string) =>
  Effect.gen(function* () {
    const session = yield* withDb(db => Effect.runPromise(Repo.updateHeartbeatTx(db, sessionId, userId)));
    if (!session) return yield* Effect.fail(new TestSessionNotFoundError({ message: "Test session not found" }));
    return true;
  });

export const getAvailableTestsEffect = (userId: string) =>
  Effect.gen(function* () {
    const data = yield* withDb(db => Effect.runPromise(Repo.getAvailableTestsDataTx(db, userId)));
    return data;
  });
