// packages/workers/parent-digest.worker.ts
// Sends weekly WhatsApp digest to parents about their child's study activity.
import { Worker }   from 'bullmq'
import { prisma }   from '@qubra/db'
import { connection } from './queues'

export const parentDigestWorker = new Worker('qubra_parent_digest', async (job) => {
  const parents = await prisma.parentLink.findMany({
    where:   { isActive: true },
    include: {
      student: {
        include: { streak: true }
      }
    }
  })

  let sent = 0
  for (const link of parents) {
    const student = link.student
    const weekAgo = new Date()
    weekAgo.setDate(weekAgo.getDate() - 7)

    const [tests, flashAttempts] = await Promise.all([
      prisma.testAttempt.count({ where: { userId: student.id, createdAt: { gte: weekAgo } } }),
      prisma.flashChallengeAttempt.count({ where: { userId: student.id, submittedAt: { gte: weekAgo } } })
    ])

    const message = `Qubra Weekly Report for ${student.fullName}:
📚 Study Streak: ${student.streak?.currentStreak ?? 0} days
📝 Tests taken this week: ${tests}
⚡ Flash challenges: ${flashAttempts}/7 days
◆ Qubits balance: ${student.qubitBalance}

Keep encouraging them! — Team Qubra`

    // TODO: integrate Twilio WhatsApp when credentials are ready
    // await sendWhatsApp(link.phone, message)
    console.log(`[parent-digest] Would send to ${link.phone}:`, message)
    sent++
  }

  console.log(`[parent-digest] Digest prepared for ${sent} parents`)
}, { connection: connection as any, concurrency: 3 })
