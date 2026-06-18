// packages/workers/flash.worker.ts
import { Worker }        from 'bullmq'
import { prisma }        from '@qubra/db'
import { connection, queues } from './queues'
import Redis             from 'ioredis'
import { transactQubits } from './qubit.worker'

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379'
const redis = new Redis(redisUrl)

export const flashWorker = new Worker('qubra_flash', async (job) => {

  // ── build_daily_challenge — runs at 4:30 AM ──────────────────────────
  if (job.name === 'build_daily_challenge') {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const existing = await prisma.flashChallenge.findUnique({ where: { date: today } })
    if (existing) return  // idempotent

    // 5 current affairs questions
    const caQuestions = await prisma.question.findMany({
      where:   { isActive: true, createdAt: { gte: today } },
      orderBy: { createdAt: 'desc' },
      take:    5
    })

    // 5 subject questions — weighted toward platform-wide weak topics
    const weakTopics = await prisma.$queryRaw<any[]>`
      SELECT "topic_id" as "topicId", AVG(accuracy) as avg_acc
      FROM "user_topic_stats"
      WHERE accuracy < 50
      GROUP BY "topic_id"
      ORDER BY avg_acc ASC LIMIT 3
    `
    const subjectQs = await prisma.question.findMany({
      where:   { topicId: { in: weakTopics.map(t => t.topicId) }, isActive: true },
      orderBy: { createdAt: 'asc' },
      take:    5
    })

    const allQuestions = [...caQuestions, ...subjectQs].slice(0, 10)
    await prisma.flashChallenge.create({ data: {
      date:      today,
      questions: allQuestions.map((q, i) => ({ questionId: q.id, order: i })),
      opensAt:   new Date(today.getTime() + 7 * 3_600_000),         // 7:00 AM
      closesAt:  new Date(today.getTime() + 23 * 3_600_000 + 59 * 60_000) // 11:59 PM
    }})
  }

  // ── score_submission — runs when student submits flash attempt ────────
  if (job.name === 'score_submission') {
    const { attemptId, userId, isPerfect, score, district } = job.data

    const qubitAmount = isPerfect
      ? parseInt(process.env.QUBIT_FLASH_PERFECT || '25')
      : parseInt(process.env.QUBIT_FLASH_COMPLETE || '10')

    // 1. Award Qubits
    await transactQubits(userId, qubitAmount,
      isPerfect ? 'FLASH_PERFECT' : 'FLASH_COMPLETE',
      attemptId, `flash-reward-${attemptId}`
    )

    // 2. Update Redis leaderboard (district-aware)
    // Score formula: (correct * 1_000_000) + (1_000_000 - timeTakenMs)
    // ensures: same correct count → faster time ranks higher
    const dateStr  = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    const distKey  = `leaderboard:flash:${dateStr}:${district ?? 'all'}`
    const globalKey = `leaderboard:flash:${dateStr}:all`
    await redis.zadd(distKey, score, userId)
    await redis.zadd(globalKey, score, userId)
    await redis.expire(distKey, 172_800)   // 48h
    await redis.expire(globalKey, 172_800)

    // 3. Keep streak alive
    await queues.streak.add('update_streak', { userId, activityType: 'FLASH' })

    // 4. Check achievements
    await queues.achievements.add('check_and_award', {
      userId, event: 'FLASH_SUBMITTED', data: { isPerfect, score }
    })
  }

}, { connection: connection as any, concurrency: 5 })
