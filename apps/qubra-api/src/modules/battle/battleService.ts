import prisma from '@/src/common/prisma';
import { getRedis } from '@/src/common/redis';
import { createLogger } from '@/src/common/logger';
import { transactQubits } from '@/src/modules/qubits/qubitService';

const log = createLogger('battle-service');

const QUBIT_BATTLE_WIN         = parseInt(process.env['QUBIT_BATTLE_WIN']         ?? '50');
const QUBIT_BATTLE_PARTICIPATE = parseInt(process.env['QUBIT_BATTLE_PARTICIPATE'] ?? '10');

// ─── Challenge a specific user ────────────────────────────────────────────────

export async function challengeUser(challengerId: string, opponentId: string, examId: string) {
  if (challengerId === opponentId) throw new Error('Cannot challenge yourself');

  // Pick 15 random questions for the exam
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

// ─── Accept a challenge ───────────────────────────────────────────────────────

export async function acceptChallenge(sessionId: string, userId: string) {
  const session = await prisma.battleSession.findUniqueOrThrow({ where: { id: sessionId } });

  if (session.opponentId !== userId)   throw new Error('Not the opponent');
  if (session.status !== 'PENDING')    throw new Error('Session not pending');

  const updated = await prisma.battleSession.update({
    where: { id: sessionId },
    data: { status: 'ACTIVE', startedAt: new Date() },
  });

  // Notify both players via Redis pub/sub
  const redis = getRedis();
  await redis.publish(
    `battle:${sessionId}`,
    JSON.stringify({ type: 'BATTLE_STARTED', sessionId }),
  );

  return updated;
}

// ─── Submit an answer ─────────────────────────────────────────────────────────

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

  // Fetch correct answer
  const question = await prisma.question.findUniqueOrThrow({
    where: { id: questionId },
    select: { answerIndex: true },
  });

  // selected is A/B/C/D — convert to index for comparison
  const selectedIndex = ['A', 'B', 'C', 'D'].indexOf(selected);
  const isCorrect = question.answerIndex === selectedIndex;

  await prisma.battleAnswer.create({
    data: { sessionId, userId, questionId, selected, isCorrect, answeredAt },
  });

  // Update score
  if (isCorrect) {
    const field = userId === session.challengerId ? 'challengerScore' : 'opponentScore';
    await prisma.battleSession.update({
      where: { id: sessionId },
      data: { [field]: { increment: 1 } },
    });
  }

  // Fetch updated session
  const updated = await prisma.battleSession.findUniqueOrThrow({ where: { id: sessionId } });

  // Check if all questions answered by both players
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

// ─── End battle ───────────────────────────────────────────────────────────────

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

  // Award participation Qubits
  await transactQubits(challengerId, QUBIT_BATTLE_PARTICIPATE, 'BATTLE_PARTICIPATE', sessionId, `battle-part-${sessionId}-${challengerId}`);
  await transactQubits(opponentId,   QUBIT_BATTLE_PARTICIPATE, 'BATTLE_PARTICIPATE', sessionId, `battle-part-${sessionId}-${opponentId}`);

  if (winnerId) {
    await transactQubits(winnerId, QUBIT_BATTLE_WIN, 'BATTLE_WIN', sessionId, `battle-win-${sessionId}`);
  }

  // Broadcast game-over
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

// ─── Get battle result ────────────────────────────────────────────────────────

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
