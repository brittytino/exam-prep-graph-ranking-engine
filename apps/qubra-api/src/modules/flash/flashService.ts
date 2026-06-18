import prisma from '@/src/common/prisma';
import { getRedis } from '@/src/common/redis';
import { createLogger } from '@/src/common/logger';
import { transactQubits } from '@/src/modules/qubits/qubitService';

const log = createLogger('flash-service');

const QUBIT_FLASH_COMPLETE = parseInt(process.env['QUBIT_FLASH_COMPLETE'] ?? '10');
const QUBIT_FLASH_PERFECT  = parseInt(process.env['QUBIT_FLASH_PERFECT']  ?? '25');

// ─── Get today's challenge ────────────────────────────────────────────────────

export async function getTodayChallenge(userId: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const challenge = await prisma.flashChallenge.findUnique({
    where: { date: today },
  });

  if (!challenge) return null;

  // Check if user already attempted
  const attempt = await prisma.flashChallengeAttempt.findUnique({
    where: { flashId_userId: { flashId: challenge.id, userId } },
  });

  // Fetch questions (strip answerIndex for unattempted)
  const questionIds = (challenge.questions as any[]).map((q: any) => q.questionId);
  const questions = await prisma.question.findMany({
    where: { id: { in: questionIds } },
    select: {
      id: true,
      questionTa: true,
      questionEn: true,
      optionsTa: true,
      optionsEn: true,
      difficulty: true,
      languageMode: true,
      // answerIndex intentionally omitted — server grades on submit
    },
  });

  return {
    id: challenge.id,
    date: challenge.date,
    opensAt: challenge.opensAt,
    closesAt: challenge.closesAt,
    totalAttempts: challenge.totalAttempts,
    questions,
    attempt: attempt ?? null,
  };
}

// ─── Start attempt ────────────────────────────────────────────────────────────

export async function startAttempt(userId: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const challenge = await prisma.flashChallenge.findUnique({ where: { date: today } });
  if (!challenge) throw new Error('NO_FLASH_TODAY');

  const now = new Date();
  if (now < challenge.opensAt)  throw new Error('FLASH_NOT_OPEN_YET');
  if (now > challenge.closesAt) throw new Error('FLASH_CLOSED');

  // Check existing — error if already started
  const existing = await prisma.flashChallengeAttempt.findUnique({
    where: { flashId_userId: { flashId: challenge.id, userId } },
  });
  if (existing) throw new Error('ALREADY_ATTEMPTED');

  return { flashId: challenge.id, startsAt: new Date() };
}

// ─── Submit attempt ───────────────────────────────────────────────────────────

export async function submitAttempt(
  userId: string,
  flashId: string,
  answers: { questionId: string; selected: number; timeTakenMs: number }[],
  district?: string,
) {
  const challenge = await prisma.flashChallenge.findUniqueOrThrow({ where: { id: flashId } });

  if (new Date() > challenge.closesAt) throw new Error('FLASH_CLOSED');

  // Check not already submitted
  const existing = await prisma.flashChallengeAttempt.findUnique({
    where: { flashId_userId: { flashId, userId } },
  });
  if (existing) throw new Error('ALREADY_SUBMITTED');

  // Fetch correct answers server-side
  const questionIds = answers.map((a) => a.questionId);
  const questions = await prisma.question.findMany({
    where: { id: { in: questionIds } },
    select: { id: true, answerIndex: true },
  });

  const answerMap = Object.fromEntries(questions.map((q) => [q.id, q.answerIndex]));

  // Grade each answer
  let correct = 0;
  let totalTimeMs = 0;
  const gradedAnswers = answers.map((a) => {
    const isCorrect = answerMap[a.questionId] === a.selected;
    if (isCorrect) correct++;
    totalTimeMs += a.timeTakenMs;
    return { questionId: a.questionId, selected: a.selected, isCorrect, timeTakenMs: a.timeTakenMs };
  });

  const isPerfect = correct === answers.length;
  const score = correct * 1_000_000 + (1_000_000 - Math.min(totalTimeMs, 999_999));

  // Save attempt
  const attempt = await prisma.flashChallengeAttempt.create({
    data: {
      flashId,
      userId,
      answers: gradedAnswers as any,
      score,
      totalQuestions: answers.length,
      timeTakenMs: totalTimeMs,
      qubitEarned: isPerfect ? QUBIT_FLASH_PERFECT : QUBIT_FLASH_COMPLETE,
      isPerfect,
    },
  });

  // Increment attempt counter
  await prisma.flashChallenge.update({
    where: { id: flashId },
    data: { totalAttempts: { increment: 1 } },
  });

  // Award Qubits
  await transactQubits(
    userId,
    isPerfect ? QUBIT_FLASH_PERFECT : QUBIT_FLASH_COMPLETE,
    isPerfect ? 'FLASH_PERFECT' : 'FLASH_COMPLETE',
    attempt.id,
    `flash-reward-${attempt.id}`,
  );

  // Update Redis leaderboard
  const redis = getRedis();
  const dateStr   = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const globalKey = `leaderboard:flash:${dateStr}:all`;
  await redis.zadd(globalKey, score, userId);
  await redis.expire(globalKey, 172_800);

  if (district) {
    const distKey = `leaderboard:flash:${dateStr}:${district}`;
    await redis.zadd(distKey, score, userId);
    await redis.expire(distKey, 172_800);
  }

  log.info({ userId, correct, isPerfect, score }, 'Flash attempt submitted');

  return {
    correct,
    total: answers.length,
    isPerfect,
    score,
    qubitEarned: isPerfect ? QUBIT_FLASH_PERFECT : QUBIT_FLASH_COMPLETE,
    gradedAnswers,
  };
}

// ─── Leaderboard ─────────────────────────────────────────────────────────────

export async function getLeaderboard(userId: string, district?: string) {
  const redis   = getRedis();
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const key     = district
    ? `leaderboard:flash:${dateStr}:${district}`
    : `leaderboard:flash:${dateStr}:all`;

  // Top 100 with scores (descending)
  const raw = await redis.zrevrangebyscore(key, '+inf', '-inf', 'WITHSCORES', 'LIMIT', 0, 100);

  const entries: { userId: string; score: number; rank: number }[] = [];
  for (let i = 0; i < raw.length; i += 2) {
    const uid   = raw[i];
    const score = raw[i + 1];
    if (uid && score) entries.push({ userId: uid, score: parseInt(score), rank: i / 2 + 1 });
  }

  // Caller's rank
  const myRank = await redis.zrevrank(key, userId);

  return { entries, myRank: myRank !== null ? myRank + 1 : null };
}

// ─── History ─────────────────────────────────────────────────────────────────

export async function getHistory(userId: string, days = 30) {
  const since = new Date();
  since.setDate(since.getDate() - days);

  return prisma.flashChallengeAttempt.findMany({
    where: { userId, submittedAt: { gte: since } },
    orderBy: { submittedAt: 'desc' },
    select: {
      id: true,
      score: true,
      isPerfect: true,
      totalQuestions: true,
      qubitEarned: true,
      submittedAt: true,
      flash: { select: { date: true } },
    },
  });
}
