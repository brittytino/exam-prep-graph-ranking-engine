// packages/workers/achievements.worker.ts
import { Worker }         from 'bullmq'
import { prisma }         from '@qubra/db'
import { connection }     from './queues'
import { transactQubits } from './qubit.worker'

type AchievementRule = (data: any, userId: string) => Promise<boolean>

const ACHIEVEMENT_RULES: Record<string, AchievementRule> = {
  FIRST_FLASH:      async (_, userId) => {
    const count = await prisma.flashChallengeAttempt.count({ where: { userId } })
    return count === 1
  },
  PERFECT_FLASH:    async (data)           => data.isPerfect === true,
  STREAK_7:         async (data)           => data.currentStreak >= 7,
  STREAK_30:        async (data)           => data.currentStreak >= 30,
  DISTRICT_TOP_10:  async (data)           => data.districtRank <= 10,
  FIRST_TEST:       async (_, userId) => {
    const count = await prisma.testAttempt.count({ where: { userId } })
    return count === 1
  },
  CENTURY_SCORE:    async (data)           => data.score >= 100,
  VETRI_VEERAN:     async (data)           => data.event === 'RESULT_VERIFIED',
  FIRST_BATTLE_WIN: async (data, userId)   => data.winnerId === userId,
  COMMUNITY_HELPER: async (data)           => data.event === 'ANSWER_ACCEPTED',
}

export const achievementsWorker = new Worker('qubra_achievements', async (job) => {
  const { userId, event, data } = job.data

  const [allAchievements, earned] = await Promise.all([
    prisma.achievement.findMany(),
    prisma.userAchievement.findMany({ where: { userId } })
  ])
  const earnedIds = new Set(earned.map(e => e.achievementId))

  for (const achievement of allAchievements) {
    if (earnedIds.has(achievement.id)) continue
    const rule = ACHIEVEMENT_RULES[achievement.key]
    if (!rule) continue

    let qualifies = false
    try {
      qualifies = await rule({ ...data, event }, userId)
    } catch {
      continue
    }
    if (!qualifies) continue

    await prisma.userAchievement.create({
      data: { userId, achievementId: achievement.id }
    })

    if (achievement.qubitReward > 0) {
      await transactQubits(
        userId,
        achievement.qubitReward,
        'ADMIN_CREDIT',
        achievement.id,
        `achievement-${achievement.id}-${userId}`
      )
    }
  }
}, { connection: connection as any, concurrency: 10 })
