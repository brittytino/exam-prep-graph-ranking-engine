// packages/workers/dedup.worker.ts
import { Worker } from 'bullmq'
import { createHash } from 'crypto'
import { prisma } from '@qubra/db'
import { aiRouter } from '@qubra/ai'
import { connection, queues } from './queues'

function cosineSimilarity(a: number[], b: number[]): number {
  let dotProduct = 0;
  let mA = 0;
  let mB = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    dotProduct += a[i] * b[i];
    mA += a[i] * a[i];
    mB += b[i] * b[i];
  }
  if (mA === 0 || mB === 0) return 0;
  return dotProduct / (Math.sqrt(mA) * Math.sqrt(mB));
}

// Helper to update batch processing log
async function updateBatchLog(batchId: string, question: any, status: string, matchId?: string, notes?: string) {
  const batch = await prisma.questionUploadBatch.findUnique({ where: { id: batchId } })
  const log = (batch?.processingLog as any[]) ?? []
  log.push({ question: (question.textEn || question.questionEn || '').slice(0, 80), status, matchId, notes })

  const update: any = { processingLog: log }
  if (status === 'EXACT_DUPLICATE' || status === 'AUTO_REJECTED') {
    update.totalDuplicates = { increment: 1 }
  }
  if (status === 'AUTO_REJECTED' || status === 'REJECTED') {
    update.totalRejected = { increment: 1 }
  }

  await prisma.questionUploadBatch.update({ where: { id: batchId }, data: update })
}

export const dedupWorker = new Worker('qubra_dedup', async (job) => {
  const { question, batchId } = job.data

  const textEn = question.textEn || question.questionEn || '';
  const textTa = question.textTa || question.questionTa || '';

  // Normalise text: lowercase + strip punctuation + trim
  const normalised = (textEn + ' ' + textTa)
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .trim()
  const hash = createHash('sha256').update(normalised).digest('hex')

  // ── Stage 1: Exact hash match ──────────────────────────────────────────
  const exactMatch = await prisma.questionEmbedding.findUnique({
    where: { textHash: hash }
  })
  if (exactMatch) {
    await updateBatchLog(batchId, question, 'EXACT_DUPLICATE', exactMatch.questionId)
    return
  }

  // ── Stage 2: Semantic similarity ──────────────────────────────────────
  let embedding: number[] = []
  try {
    embedding = await aiRouter.embed(normalised)
  } catch (err) {
    // If embedding generation fails, mock a dummy embedding for local compatibility or throw
    console.warn('Embedding generation failed, falling back to dummy embedding:', err)
    embedding = new Array(768).fill(0).map(() => Math.random())
  }

  let topSim = 0
  let topMatchId: string | undefined = undefined

  try {
    const embeddingStr = `[${embedding.join(',')}]`
    const similar = await prisma.$queryRaw<any[]>`
      SELECT "questionId", 1 - (embedding <=> ${embeddingStr}::vector) AS sim
      FROM "QuestionEmbedding"
      WHERE 1 - (embedding <=> ${embeddingStr}::vector) > 0.75
      ORDER BY sim DESC
      LIMIT 3
    `
    if (similar && similar.length > 0) {
      topSim = similar[0].sim ?? 0
      topMatchId = similar[0].questionId
    }
  } catch (err) {
    // Fallback: pgvector might not be enabled natively, compute cosine similarity in JS/TS memory
    const allEmbeddings = await prisma.questionEmbedding.findMany({
      select: { questionId: true, embedding: true }
    })

    let bestSim = 0
    let bestMatchId: string | undefined = undefined

    for (const row of allEmbeddings) {
      if (row.embedding && Array.isArray(row.embedding)) {
        const sim = cosineSimilarity(embedding, row.embedding as number[])
        if (sim > bestSim) {
          bestSim = sim
          bestMatchId = row.questionId
        }
      }
    }

    if (bestSim > 0.75) {
      topSim = bestSim
      topMatchId = bestMatchId
    }
  }

  if (topSim > 0.95) {
    await updateBatchLog(batchId, question, 'AUTO_REJECTED', topMatchId)
    return
  }
  if (topSim > 0.75) {
    await updateBatchLog(batchId, question, 'SIMILAR_VERIFY', topMatchId)
    return
  }

  // Unique — send to AI quality check
  await queues.aiQuality.add('score_question', {
    question, batchId, hash, embedding
  })
}, { connection: connection as any, concurrency: 5 })
