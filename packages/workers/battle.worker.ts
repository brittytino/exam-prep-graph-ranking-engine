// packages/workers/battle.worker.ts
import { Worker } from 'bullmq'
import { prisma } from '@qubra/db'
import { connection } from './queues'

export const battleWorker = new Worker('qubra_battle', async (job) => {
  console.log('Processing battle job:', job.id, job.name)
  // Grade answers or finalize session if needed
  if (job.name === 'process_answer') {
    const { sessionId, userId, questionId, selected, isCorrect, answeredAt } = job.data
    // Update score or write response
    await prisma.battleAnswer.create({
      data: {
        sessionId,
        userId,
        questionId,
        selected,
        isCorrect,
        answeredAt
      }
    }).catch(err => console.warn('Battle answer save failed/already exists:', err))
  }
}, { connection: connection as any, concurrency: 5 })
