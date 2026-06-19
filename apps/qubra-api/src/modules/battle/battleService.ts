import prisma from '@/src/common/prisma';
import { getRedis } from '@/src/common/redis';
import { createLogger } from '@/src/common/logger';
import { transactQubits } from '@/src/modules/qubits/qubitService';

const log = createLogger('battle-service');

const QUBIT_BATTLE_WIN         = parseInt(process.env['QUBIT_BATTLE_WIN'] ?? '50');
const QUBIT_BATTLE_PARTICIPATE = parseInt(process.env['QUBIT_BATTLE_PARTICIPATE'] ?? '10');

// ─── Matchmake ───────────────────────────────────────────────────────────────

export async function matchmake(userId: string) {
  // Find a pending battle waiting for opponent (not created by this user)
  const pending = await prisma.battleSession.findFirst({
    where: {
      status: 'PENDING',
      NOT: { challengerId: userId }
    }
  });

  if (pending) {
    const session = await prisma.battleSession.update({
      where: { id: pending.id },
      data:  { opponentId: userId, status: 'ACTIVE', startedAt: new Date() }
    });

    const redis = getRedis();
    await redis.publish(`battle:${session.id}`, JSON.stringify({ type: 'BATTLE_STARTED', sessionId: session.id }));

    return { sessionId: session.id, matched: true };
  }

  // Create new battle session
  const questions = await prisma.$queryRaw<{ id: string; exam_id: string }[]>`
    SELECT id, exam_id FROM questions WHERE is_active = true ORDER BY random() LIMIT 15
  `;

  if (questions.length < 5) throw new Error('Not enough questions available');

  const targetExam = await prisma.userTargetExam.findFirst({ where: { userId } });
  const examId = targetExam?.examId ?? (questions[0]! as any).exam_id;

  const session = await prisma.battleSession.create({
    data: {
      challengerId: userId,
      opponentId: userId, // Will be replaced
      examId,
      questions: questions.map(q => q.id),
      status: 'PENDING'
    }
  });

  return { sessionId: session.id, matched: false, waiting: true };
}

// ─── Challenge a specific user ───────────────────────────────────────────────

export async function challengeUser(challengerId: string, opponentId: string, examId: string) {
  if (challengerId === opponentId) throw new Error('Cannot challenge yourself');

  const questions = await prisma.$queryRaw<{ id: string }[]>`
    SELECT id FROM questions
    WHERE exam_id = ${examId}::uuid AND is_active = true
    ORDER BY random()
    LIMIT 15
  `;

  if (questions.length < 15) throw new Error('NOT_ENOUGH_QUESTIONS');

  const session = await prisma.battleSession.create({
    data: {
      challengerId,
      opponentId,
      examId,
      questions: questions.map((q) => q.id),
      status: 'PENDING',
    },
  });
  log.info({ sessionId: session.id, challengerId, opponentId }, 'Battle session created');
  return session;
}

// ─── Accept a challenge ──────────────────────────────────────────────────────

export async function acceptChallenge(sessionId: string, userId: string) {
  const session = await prisma.battleSession.findUniqueOrThrow({ where: { id: sessionId } });

  if (session.opponentId !== userId)   throw new Error('Not the opponent');
  if (session.status !== 'PENDING')    throw new Error('Session not pending');

  const updated = await prisma.battleSession.update({
    where: { id: sessionId },
    data: { status: 'ACTIVE', startedAt: new Date() },
  });

  const redis = getRedis();
  await redis.publish(
    `battle:${sessionId}`,
    JSON.stringify({ type: 'BATTLE_STARTED', sessionId }),
  );

  return updated;
}

// ─── Submit an answer ────────────────────────────────────────────────────────

export async function submitAnswer(
  sessionId: string,
  userId: string,
  questionId: string,
  selected: string,
  answeredAt: number,
) {
  const session = await prisma.battleSession.findUniqueOrThrow({ where: { id: sessionId } });
  if (session.status !== 'ACTIVE') throw new Error('Battle not active');
  if (session.challengerId !== userId && session.opponentId !== userId) {
    throw new Error('Not a participant');
  }

  const question = await prisma.question.findUniqueOrThrow({
    where: { id: questionId },
    select: { answerIndex: true },
  });

  const selectedIndex = ['A', 'B', 'C', 'D'].indexOf(selected);
  const isCorrect = question.answerIndex === selectedIndex;

  await prisma.battleAnswer.create({
    data: { sessionId, userId, questionId, selected, isCorrect, answeredAt },
  });

  if (isCorrect) {
    const field = userId === session.challengerId ? 'challengerScore' : 'opponentScore';
    await prisma.battleSession.update({
      where: { id: sessionId },
      data: { [field]: { increment: 1 } },
    });
  }

  const updated = await prisma.battleSession.findUniqueOrThrow({ where: { id: sessionId } });

  const answers = await prisma.battleAnswer.findMany({ where: { sessionId } });
  const totalQ  = (session.questions as string[]).length;
  const countByUser = new Map<string, number>();
  for (const a of answers) {
    countByUser.set(a.userId, (countByUser.get(a.userId) ?? 0) + 1);
  }

  const bothFinished =
    (countByUser.get(session.challengerId) ?? 0) >= totalQ &&
    (countByUser.get(session.opponentId)   ?? 0) >= totalQ;

  if (bothFinished) {
    await endBattle(session.id, updated.challengerScore, updated.opponentScore, session.challengerId, session.opponentId);
  } else {
    const redis = getRedis();
    await redis.publish(
      `battle:${sessionId}`,
      JSON.stringify({
        type: 'SCORE_UPDATE',
        scores: { challenger: updated.challengerScore, opponent: updated.opponentScore },
      }),
    );
  }

  return { isCorrect, scores: { challenger: updated.challengerScore, opponent: updated.opponentScore } };
}

// ─── End battle ──────────────────────────────────────────────────────────────

async function endBattle(
  sessionId: string,
  challengerScore: number,
  opponentScore: number,
  challengerId: string,
  opponentId: string,
) {
  let winnerId: string | null = null;
  if      (challengerScore > opponentScore) winnerId = challengerId;
  else if (opponentScore > challengerScore) winnerId = opponentId;

  await prisma.battleSession.update({
    where: { id: sessionId },
    data: { status: 'COMPLETED', ...(winnerId ? { winnerId } : {}), endedAt: new Date() },
  });

  await transactQubits(challengerId, QUBIT_BATTLE_PARTICIPATE, 'BATTLE_PARTICIPATE', sessionId, `battle-part-${sessionId}-${challengerId}`);
  await transactQubits(opponentId,   QUBIT_BATTLE_PARTICIPATE, 'BATTLE_PARTICIPATE', sessionId, `battle-part-${sessionId}-${opponentId}`);

  if (winnerId) {
    await transactQubits(winnerId, QUBIT_BATTLE_WIN, 'BATTLE_WIN', sessionId, `battle-win-${sessionId}`);
  }

  const redis = getRedis();
  await redis.publish(
    `battle:${sessionId}`,
    JSON.stringify({
      type:    'BATTLE_ENDED',
      scores:  { challenger: challengerScore, opponent: opponentScore },
      winnerId,
    }),
  );
}

// ─── Get battle result ───────────────────────────────────────────────────────

export async function getResult(sessionId: string, userId: string) {
  const session = await prisma.battleSession.findFirst({
    where: {
      id: sessionId,
      OR: [{ challengerId: userId }, { opponentId: userId }],
    },
    include: {
      challenger: { select: { id: true, fullName: true } },
      opponent:   { select: { id: true, fullName: true } },
    },
  });
  if (!session) throw new Error('Session not found');
  return session;
}
