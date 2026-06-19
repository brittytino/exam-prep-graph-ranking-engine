// packages/workers/share-card.worker.ts
// Generates share card URLs for achievements.
// Full implementation: use sharp/canvas to render image → Cloudinary.
// Current: generates web share URL (sufficient for MVP).
import { Worker }   from 'bullmq'
import { prisma }   from '@qubra/db'
import { connection } from './queues'

export const shareCardWorker = new Worker('qubra_share_card', async (job) => {
  const { userId, achievementId, type } = job.data

  const shareUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? 'https://qubra.in'}/share/${type}/${achievementId}?user=${userId}`

  if (achievementId) {
    await prisma.userAchievement.updateMany({
      where: { userId, achievementId },
      data:  { shareCardUrl: shareUrl }
    })
  }

  console.log(`[share-card] Generated share URL for user=${userId} achievement=${achievementId}`)
  return { shareCardUrl: shareUrl }
}, { connection: connection as any, concurrency: 5 })
