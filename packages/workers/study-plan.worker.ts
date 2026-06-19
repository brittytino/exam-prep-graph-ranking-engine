// packages/workers/study-plan.worker.ts
import { Worker }       from 'bullmq'
import { prisma }       from '@qubra/db'
import { aiRouter, prompts } from '@qubra/ai'
import { connection }   from './queues'

export const studyPlanWorker = new Worker('qubra_study_plan', async (job) => {

  // ── generate_plan ────────────────────────────────────────────────────
  if (job.name === 'generate_plan') {
    const { userId } = job.data
    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user?.examDate) {
      console.warn(`[study-plan] User ${userId} has no examDate — skipping`)
      return
    }

    const topicStats = await prisma.userTopicStat.findMany({ where: { userId } })
    const profile = {
      examDate:       user.examDate.toISOString().slice(0, 10),
      dailyStudyMins: (user as any).dailyStudyMins ?? 60,
      weakTopics:     topicStats.filter(t => Number(t.accuracy) < 50).map(t => t.topicId),
      strongTopics:   topicStats.filter(t => Number(t.accuracy) >= 70).map(t => t.topicId),
      preferredLang:  user.preferredLang ?? 'ta',
    }

    const raw     = await aiRouter.completeHeavy(prompts.studyPlan(profile), 'study_plan_generation')
    const entries = JSON.parse(raw.replace(/```json|```/g, '').trim())

    // Upsert the study plan record
    const plan = await prisma.studyPlan.upsert({
      where:  { userId },
      create: {
        userId,
        examId:   (user as any).targetExamId ?? '',
        examDate: user.examDate,
        entries:  { create: entries }
      },
      update: { lastUpdated: new Date() }
    })

    // Replace incomplete entries with fresh ones
    await prisma.studyPlanEntry.deleteMany({ where: { planId: plan.id, isCompleted: false } })
    await prisma.studyPlanEntry.createMany({
      data: entries.map((e: any) => ({ ...e, planId: plan.id, date: new Date(e.date) }))
    })

    console.log(`[study-plan] Plan generated for user ${userId} — ${entries.length} entries`)
  }

  // ── reschedule_plans ─────────────────────────────────────────────────
  if (job.name === 'reschedule_plans') {
    // Every Sunday: find incomplete entries from past week, push forward 7 days
    const missed = await prisma.studyPlanEntry.findMany({
      where: {
        date:        { lt: new Date() },
        isCompleted: false,
        rescheduled: false,
        taskType:    { not: 'REST' }
      },
      take: 50
    })

    for (const entry of missed) {
      const newDate = new Date(entry.date)
      newDate.setDate(newDate.getDate() + 7)
      await prisma.studyPlanEntry.update({
        where: { id: entry.id },
        data:  { date: newDate, rescheduled: true }
      })
    }

    console.log(`[study-plan] Rescheduled ${missed.length} missed plan entries`)
  }
}, { connection: connection as any, concurrency: 3 })
