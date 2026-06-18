import { NextRequest } from 'next/server';
import { handleError, ok, created } from '@/src/common/http';
import { requireSession } from '@/src/common/auth';
import prisma from '@/src/common/prisma';
import { getRedis } from '@/src/common/redis';
import { getQueue } from '@/src/jobs/queues';
import { transactQubits } from '@/src/modules/qubits/qubitService';
import { z } from 'zod';

const AI_DOUBT_FREE_PER_DAY = parseInt(process.env['AI_DOUBT_FREE_PER_DAY'] ?? '5');
const QUBIT_AI_DOUBT_COST   = parseInt(process.env['QUBIT_AI_DOUBT_COST']   ?? '20');

// ─── POST /api/ai/doubt ───────────────────────────────────────────────────────
export async function handleDoubt(request: NextRequest) {
  const session = await requireSession(request);
  const body    = await request.json();
  const { question, topic, lang } = z.object({
    question: z.string().min(5),
    topic:    z.string().default('General'),
    lang:     z.enum(['ta', 'en']).default('ta'),
  }).parse(body);

  const redis      = getRedis();
  const today      = new Date().toISOString().slice(0, 10);
  const key        = `ai:doubt:free:${session.sub}:${today}`;
  const usedToday  = parseInt((await redis.get(key)) ?? '0');

  if (usedToday >= AI_DOUBT_FREE_PER_DAY) {
    // Deduct Qubits for extra usage
    await transactQubits(
      session.sub,
      -QUBIT_AI_DOUBT_COST,
      'DOUBT_SESSION',
      undefined,
      `doubt-${session.sub}-${Date.now()}`,
    );
  }

  // Dynamic import to avoid loading heavy deps at module init time
  const { aiRouter, prompts } = await import('@qubra/ai');
  const answer = await aiRouter.complete(
    prompts.doubtSolver(question, topic, lang),
    'doubt_solver',
    session.sub,
  );

  // Increment usage counter
  await redis.incr(key);
  await redis.expire(key, 86400);

  return ok({ answer, usedToday: usedToday + 1, freeLimit: AI_DOUBT_FREE_PER_DAY });
}

// ─── POST /api/ai/explain/[questionId] ───────────────────────────────────────
export async function explainQuestion(request: NextRequest, questionId: string) {
  await requireSession(request);

  const redis    = getRedis();
  const cacheKey = `ai:explain:${questionId}`;
  const cached   = await redis.get(cacheKey);
  if (cached) return ok({ explanation: cached, cached: true });

  const question = await prisma.question.findUniqueOrThrow({
    where: { id: questionId },
    select: { questionEn: true, questionTa: true, answerIndex: true, explanationEn: true, explanationTa: true },
  });

  const { aiRouter } = await import('@qubra/ai');
  const answerLetter = ['A', 'B', 'C', 'D'][question.answerIndex];
  const prompt = `Explain in simple Tamil why the answer to this TNPSC question is option "${answerLetter}". Keep it under 150 words.\n\nQuestion: ${question.questionEn ?? question.questionTa}\n\nExisting explanation: ${question.explanationEn ?? question.explanationTa ?? 'None'}`;
  const explanation = await aiRouter.complete(prompt, 'question_explanation');

  await redis.set(cacheKey, explanation, 'EX', 86400); // Cache 24h

  return ok({ explanation, cached: false });
}

// ─── POST /api/ai/study-plan/generate ────────────────────────────────────────
export async function generateStudyPlan(request: NextRequest) {
  const session = await requireSession(request);
  const body    = await request.json();
  const profile = z.object({
    examId:        z.string(),
    examDate:      z.string(),
    dailyGoalMins: z.number().int().min(15).max(480).default(60),
    weakTopics:    z.array(z.string()).optional(),
  }).parse(body);

  const studyPlanQueue = getQueue('qubra_study_plan' as any);
  const job = await studyPlanQueue.add(
    'generate_plan',
    { userId: session.sub, ...profile },
    { jobId: `study-plan-${session.sub}`, attempts: 3 },
  );

  return created({ jobId: job.id, message: 'Study plan queued. Poll GET /api/ai/study-plan for result.' });
}

// ─── GET /api/ai/study-plan ───────────────────────────────────────────────────
export async function getStudyPlan(request: NextRequest) {
  const session = await requireSession(request);
  const plan    = await prisma.studyPlan.findUnique({
    where: { userId: session.sub },
    include: {
      entries: {
        orderBy: { date: 'asc' },
        where:   { date: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } },
      },
    },
  });
  return ok(plan ?? null);
}

// ─── POST /api/ai/study-plan/complete ────────────────────────────────────────
export async function completeEntry(request: NextRequest) {
  const session = await requireSession(request);
  const body    = await request.json();
  const { entryId } = z.object({ entryId: z.string() }).parse(body);

  const entry = await prisma.studyPlanEntry.findFirst({
    where: { id: entryId, plan: { userId: session.sub } },
  });
  if (!entry) throw new Error('Entry not found');

  await prisma.studyPlanEntry.update({ where: { id: entryId }, data: { isCompleted: true } });
  return ok({ entryId, completed: true });
}
