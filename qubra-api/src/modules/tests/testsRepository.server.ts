import { Effect } from "effect";
import { Prisma } from "@prisma/client";
import { DatabaseError } from "@/src/common/errors";

export const getQuestionsForDailyTx = (tx: Prisma.TransactionClient, userId: string, examId: string, count: number) =>
  Effect.tryPromise({
    try: async () => {
      return await tx.$queryRaw<{ id: string; topic_id: string }[]>`
        SELECT q.id, q.topic_id
        FROM questions q
        LEFT JOIN concept_mastery cm ON cm.topic_id = q.topic_id AND cm.user_id = ${userId}::UUID
        WHERE q.exam_id = ${examId}::UUID
          AND q.is_active = TRUE
          AND q.is_disputed = FALSE
        ORDER BY COALESCE(cm.mastery_score, 0) ASC, RANDOM()
        LIMIT ${count}
      `;
    },
    catch: (e) => new DatabaseError({ message: "Failed to fetch daily questions", details: e }),
  });

export const getQuestionsByTopicsTx = (tx: Prisma.TransactionClient, examId: string, topicIds: string[], count: number) =>
  Effect.tryPromise({
    try: async () => {
      return await tx.$queryRaw<{ id: string }[]>`
        SELECT id FROM questions
        WHERE exam_id = ${examId}::UUID
          AND topic_id = ANY(${topicIds}::UUID[])
          AND is_active = TRUE
          AND is_disputed = FALSE
        ORDER BY RANDOM()
        LIMIT ${count}
      `;
    },
    catch: (e) => new DatabaseError({ message: "Failed to fetch practice questions", details: e }),
  });

export const getQuestionsRandomTx = (tx: Prisma.TransactionClient, examId: string, count: number) =>
  Effect.tryPromise({
    try: async () => {
      return await tx.$queryRaw<{ id: string }[]>`
        SELECT id FROM questions
        WHERE exam_id = ${examId}::UUID
          AND is_active = TRUE
          AND is_disputed = FALSE
        ORDER BY RANDOM()
        LIMIT ${count}
      `;
    },
    catch: (e) => new DatabaseError({ message: "Failed to fetch random questions", details: e }),
  });

export const createTestSessionTx = (tx: Prisma.TransactionClient, data: Prisma.TestSessionUncheckedCreateInput) =>
  Effect.tryPromise({
    try: () => tx.testSession.create({ data }),
    catch: (e) => new DatabaseError({ message: "Failed to create test session", details: e }),
  });

export const fetchQuestionsTopicIdsTx = (tx: Prisma.TransactionClient, questionIds: string[]) =>
  Effect.tryPromise({
    try: () => tx.question.findMany({
      where: { id: { in: questionIds } },
      select: { id: true, topicId: true },
    }),
    catch: (e) => new DatabaseError({ message: "Failed to fetch question topics", details: e }),
  });

export const createTestSessionItemsTx = (tx: Prisma.TransactionClient, data: Prisma.TestSessionItemUncheckedCreateInput[]) =>
  Effect.tryPromise({
    try: () => tx.testSessionItem.createMany({ data }),
    catch: (e) => new DatabaseError({ message: "Failed to create session items", details: e }),
  });

export const getTestSession = (db: Prisma.TransactionClient, sessionId: string, userId: string) =>
  Effect.tryPromise({
    try: () => db.testSession.findFirst({
      where: { id: sessionId, userId },
      include: {
        items: {
          include: {
            question: {
              select: {
                id: true,
                questionTa: true,
                questionEn: true,
                optionsTa: true,
                optionsEn: true,
                difficulty: true,
                languageMode: true,
                marks: true,
                isPyq: true,
                pyqYear: true,
              },
            },
          },
          orderBy: { sortOrder: "asc" },
        },
      },
    }),
    catch: (e) => new DatabaseError({ message: "Failed to get test session", details: e }),
  });

export const markSessionExpiredTx = (tx: Prisma.TransactionClient, sessionId: string) =>
  Effect.tryPromise({
    try: () => tx.testSession.update({
      where: { id: sessionId },
      data: { status: "expired" },
    }),
    catch: (e) => new DatabaseError({ message: "Failed to mark session expired", details: e }),
  });

export const getSessionForUpdateTx = (tx: Prisma.TransactionClient, sessionId: string, userId: string) =>
  Effect.tryPromise({
    try: () => tx.$queryRaw<{ id: string; exam_id: string; status: string; server_deadline: Date | null; mode: string }[]>`
      SELECT id, exam_id, status, server_deadline, mode
      FROM test_sessions
      WHERE id = ${sessionId}::UUID AND user_id = ${userId}::UUID
      FOR UPDATE
    `,
    catch: (e) => new DatabaseError({ message: "Failed to lock test session", details: e }),
  });

export const getSessionItemsWithAnswersTx = (tx: Prisma.TransactionClient, sessionId: string) =>
  Effect.tryPromise({
    try: () => tx.testSessionItem.findMany({
      where: { sessionId },
      include: {
        question: {
          select: {
            id: true,
            topicId: true,
            answerIndex: true,
            marks: true,
            negativeMarks: true,
          },
        },
      },
    }),
    catch: (e) => new DatabaseError({ message: "Failed to fetch session items", details: e }),
  });

export const getPercentileTx = (tx: Prisma.TransactionClient, examId: string, score: number) =>
  Effect.tryPromise({
    try: () => tx.$queryRaw<{ percentile: number }[]>`
      SELECT
        ROUND(
          (COUNT(CASE WHEN score < ${score} THEN 1 END)::FLOAT / NULLIF(COUNT(*), 0)) * 100
        ) as percentile
      FROM test_attempts
      WHERE exam_id = ${examId}::UUID
        AND created_at > NOW() - INTERVAL '30 days'
    `,
    catch: (e) => new DatabaseError({ message: "Failed to get percentile", details: e }),
  });

export const markSessionSubmittedTx = (tx: Prisma.TransactionClient, sessionId: string) =>
  Effect.tryPromise({
    try: () => tx.$executeRaw`
      UPDATE test_sessions
      SET status = 'submitted', completed_at = NOW()
      WHERE id = ${sessionId}::UUID
    `,
    catch: (e) => new DatabaseError({ message: "Failed to update session status", details: e }),
  });

export const createTestAttemptTx = (tx: Prisma.TransactionClient, data: Prisma.TestAttemptUncheckedCreateInput) =>
  Effect.tryPromise({
    try: () => tx.testAttempt.create({ data }),
    catch: (e) => new DatabaseError({ message: "Failed to create test attempt", details: e }),
  });

export const createAttemptAnswersTx = (tx: Prisma.TransactionClient, data: Prisma.TestAttemptAnswerUncheckedCreateInput[]) =>
  Effect.tryPromise({
    try: () => tx.testAttemptAnswer.createMany({ data }),
    catch: (e) => new DatabaseError({ message: "Failed to save attempt answers", details: e }),
  });

export const upsertTopicStatsTx = (tx: Prisma.TransactionClient, userId: string, examId: string, topicId: string, attempts: number, correct: number) =>
  Effect.tryPromise({
    try: () => tx.$executeRaw`
      INSERT INTO user_topic_stats (user_id, exam_id, topic_id, attempt_count, correct_count, accuracy)
      VALUES (
        ${userId}::UUID, ${examId}::UUID, ${topicId}::UUID,
        ${attempts}, ${correct},
        ${attempts > 0 ? (correct / attempts) * 100 : 0}
      )
      ON CONFLICT (user_id, exam_id, topic_id) DO UPDATE SET
        attempt_count = user_topic_stats.attempt_count + ${attempts},
        correct_count = user_topic_stats.correct_count + ${correct},
        accuracy = (
          (user_topic_stats.correct_count + ${correct})::FLOAT /
          (user_topic_stats.attempt_count + ${attempts})
        ) * 100,
        updated_at = NOW()
    `,
    catch: (e) => new DatabaseError({ message: "Failed to update topic stats", details: e }),
  });

export const updateLeaderboardScoresTx = (tx: Prisma.TransactionClient, userId: string, examId: string, scoreIncrement: number) =>
  Effect.tryPromise({
    try: () => tx.$executeRaw`
      UPDATE leaderboard_profiles
      SET
        daily_score = daily_score + ${scoreIncrement},
        weekly_score = weekly_score + ${scoreIncrement},
        monthly_score = monthly_score + ${scoreIncrement},
        all_time_score = all_time_score + ${scoreIncrement},
        updated_at = NOW()
      WHERE user_id = ${userId}::UUID AND exam_id = ${examId}::UUID
    `,
    catch: (e) => new DatabaseError({ message: "Failed to update leaderboard scores", details: e }),
  });

export const updateConceptMasteryTx = (tx: Prisma.TransactionClient, userId: string, topicId: string, isCorrect: boolean, timeSpentMs: number) =>
  Effect.tryPromise({
    try: () => {
      // Calculate confidence: 
      // If timeSpentMs < 30000 and correct, high confidence.
      // If correct but slow, medium confidence.
      // If wrong and fast, low confidence.
      const timeSecs = timeSpentMs / 1000;
      let confidenceDelta = 0;
      let masteryDelta = 0;

      if (isCorrect) {
        masteryDelta = 5;
        confidenceDelta = timeSecs < 30 ? 2 : 0;
      } else {
        masteryDelta = -5;
        confidenceDelta = timeSecs < 10 ? -2 : -1;
      }

      return tx.$executeRaw`
        INSERT INTO concept_mastery (user_id, topic_id, mastery_score, confidence, last_tested_at, updated_at)
        VALUES (
          ${userId}::UUID, ${topicId}::UUID, 
          GREATEST(0, LEAST(100, 50 + ${masteryDelta})), 
          GREATEST(0, LEAST(100, 50 + ${confidenceDelta})), 
          NOW(), NOW()
        )
        ON CONFLICT (user_id, topic_id) DO UPDATE SET
          mastery_score = GREATEST(0, LEAST(100, concept_mastery.mastery_score + ${masteryDelta})),
          confidence = GREATEST(0, LEAST(100, concept_mastery.confidence + ${confidenceDelta})),
          decay_factor = 1.0, -- reset decay on test attempt
          last_tested_at = NOW(),
          updated_at = NOW()
      `;
    },
    catch: (e) => new DatabaseError({ message: "Failed to update concept mastery", details: e }),
  });

export const getPendingReferralTx = (tx: Prisma.TransactionClient, userId: string) =>
  Effect.tryPromise({
    try: () => tx.referral.findUnique({
      where: { refereeId: userId },
      select: { id: true, status: true, referrerId: true },
    }),
    catch: (e) => new DatabaseError({ message: "Failed to get pending referral", details: e }),
  });

export const countTestAttemptsTx = (tx: Prisma.TransactionClient, userId: string) =>
  Effect.tryPromise({
    try: () => tx.testAttempt.count({ where: { userId } }),
    catch: (e) => new DatabaseError({ message: "Failed to count test attempts", details: e }),
  });

export const getTestResultsTx = (tx: Prisma.TransactionClient, sessionId: string, userId: string) =>
  Effect.tryPromise({
    try: () => tx.testAttempt.findFirst({
      where: { sessionId, userId },
      include: {
        session: {
          select: { mode: true, language: true, durationMinutes: true },
        },
        exam: {
          select: { nameTa: true, nameEn: true },
        },
        answers: {
          include: {
            question: {
              select: {
                id: true,
                questionTa: true,
                questionEn: true,
                optionsTa: true,
                optionsEn: true,
                explanationTa: true,
                explanationEn: true,
                answerIndex: true,
                difficulty: true,
              },
            },
            topic: {
              select: { id: true, nameTa: true, nameEn: true },
            },
          },
          orderBy: { createdAt: "asc" },
        },
      },
    }),
    catch: (e) => new DatabaseError({ message: "Failed to fetch test results", details: e }),
  });

export const getLeaderboardTx = (tx: Prisma.TransactionClient, examId: string, limit: number) =>
  Effect.tryPromise({
    try: () => tx.leaderboardProfile.findMany({
      where: { examId, isVisible: true },
      orderBy: { weeklyScore: "desc" },
      take: Math.min(limit, 100),
      include: {
        user: {
          select: { fullName: true, profilePictureUrl: true },
        },
      },
    }),
    catch: (e) => new DatabaseError({ message: "Failed to fetch leaderboard", details: e }),
  });

export const getUserTargetExamTx = (tx: Prisma.TransactionClient, userId: string, examId: string) =>
  Effect.tryPromise({
    try: () => tx.userTargetExam.findFirst({
      where: { userId, examId },
    }),
    catch: (e) => new DatabaseError({ message: "Failed to verify user target exam", details: e }),
  });

export const updateHeartbeatTx = (tx: Prisma.TransactionClient, sessionId: string, userId: string) =>
  Effect.tryPromise({
    try: async () => {
      const [testSession] = await tx.$queryRaw<{ id: string }[]>`
        SELECT id FROM test_sessions WHERE id = ${sessionId}::UUID AND user_id = ${userId}::UUID
      `;
      if (!testSession) return null;
      await tx.$executeRaw`UPDATE test_sessions SET last_heartbeat = NOW() WHERE id = ${sessionId}::UUID`;
      return testSession;
    },
    catch: (e) => new DatabaseError({ message: "Failed to update heartbeat", details: e }),
  });

export const getAvailableTestsDataTx = (tx: Prisma.TransactionClient, userId: string) =>
  Effect.tryPromise({
    try: async () => {
      // 1. Get user's target exams
      const targetExams = await tx.userTargetExam.findMany({
        where: { userId },
        include: { exam: { select: { id: true, nameTa: true, nameEn: true, code: true } } },
      });

      // 2. Fetch real test attempt stats from DB
      const attemptStats = await tx.$queryRaw<{ exam_id: string, mode: string, total_attempts: bigint }[]>`
        SELECT ts.exam_id, ts.mode, COUNT(DISTINCT ts.id) as total_attempts
        FROM test_sessions ts
        GROUP BY ts.exam_id, ts.mode
      `;
      
      const getAttempts = (examId: string, mode: string) => {
        const stat = attemptStats.find(s => s.exam_id === examId && s.mode === mode);
        return stat ? Number(stat.total_attempts) : 0;
      };

      const testList = targetExams.flatMap(te => {
        const mockAttempts = getAttempts(te.examId, 'mock');
        const practiceAttempts = getAttempts(te.examId, 'practice');
        
        return [
          {
            id: `${te.examId}-full`,
            examId: te.examId,
            title: `${te.exam.nameEn || te.exam.nameTa} – Full Length Test`,
            type: 'Full Length Test',
            mode: 'mock',
            questions: '200 Questions',
            duration: '180 Min',
            marks: '300 Marks',
            difficulty: 'Hard',
            difficultyColor: 'text-red-600 bg-red-50',
            attempts: `Attempted by ${mockAttempts > 1000 ? (mockAttempts/1000).toFixed(1) + 'K' : mockAttempts} Students`,
            iconBg: 'bg-red-50',
            iconColor: 'text-red-500',
          },
          {
            id: `${te.examId}-practice`,
            examId: te.examId,
            title: `${te.exam.nameEn || te.exam.nameTa} – Daily Practice`,
            type: 'Practice Test',
            mode: 'practice',
            questions: '50 Questions',
            duration: '45 Min',
            marks: '50 Marks',
            difficulty: 'Medium',
            difficultyColor: 'text-blue-600 bg-blue-50',
            attempts: `Attempted by ${practiceAttempts > 1000 ? (practiceAttempts/1000).toFixed(1) + 'K' : practiceAttempts} Students`,
            iconBg: 'bg-blue-50',
            iconColor: 'text-blue-500',
          }
        ];
      });

      // 3. User stats
      const stats = await tx.testAttempt.aggregate({
        where: { userId },
        _count: { id: true },
        _avg: { accuracy: true, score: true },
        _sum: { elapsedSeconds: true },
      });

      const maxScoreAttempt = await tx.testAttempt.findFirst({
        where: { userId },
        orderBy: { score: "desc" },
        select: { score: true, maxScore: true },
      });

      let bestScore = 0;
      if (maxScoreAttempt && Number(maxScoreAttempt.maxScore) > 0) {
        bestScore = (Number(maxScoreAttempt.score) / Number(maxScoreAttempt.maxScore)) * 100;
      }

      const totalStudyTime = stats._sum.elapsedSeconds ? Math.floor(stats._sum.elapsedSeconds / 3600) + 'h ' + Math.floor((stats._sum.elapsedSeconds % 3600) / 60) + 'm' : '0h 0m';

      return {
        testStats: [
          { label: 'Full Length Tests', count: targetExams.length * 2, color: 'text-blue-600', bg: 'bg-blue-50', iconName: 'FileText' },
          { label: 'Topic Tests', count: targetExams.length * 5, color: 'text-emerald-600', bg: 'bg-emerald-50', iconName: 'BookOpen' },
          { label: 'PYQ Tests', count: targetExams.length * 3, color: 'text-purple-600', bg: 'bg-purple-50', iconName: 'RotateCcw' },
          { label: 'Mock Tests', count: targetExams.length * 4, color: 'text-orange-600', bg: 'bg-orange-50', iconName: 'Target' },
        ],
        testList,
        userActivity: {
          attempted: stats._count.id,
          averageAccuracy: stats._avg.accuracy ? Math.round(Number(stats._avg.accuracy)) + '%' : '0%',
          bestScore: Math.round(bestScore) + '%',
          totalStudyTime,
        }
      };
    },
    catch: (e) => new DatabaseError({ message: "Failed to fetch available tests data", details: e }),
  });
