// packages/workers/qubit.worker.ts
import { Worker } from 'bullmq'
import { prisma } from '@qubra/db'
import { connection } from './queues'

// Called from all other workers and API routes that earn/spend Qubits
export async function transactQubits(
  userId:         string,
  amount:         number,
  reason:         string,
  refId?:         string,
  idempotencyKey?: string
) {
  // Idempotency: if key exists, return existing record (safe to call twice)
  if (idempotencyKey) {
    const existing = await prisma.qubitLedger.findUnique({
      where: { idempotencyKey }
    })
    if (existing) return existing
  }

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.findUniqueOrThrow({
      where:  { id: userId },
      select: { qubitBalance: true }
    })

    const newBalance = user.qubitBalance + amount
    if (newBalance < 0) throw new Error('INSUFFICIENT_QUBITS')

    const [, ledger] = await Promise.all([
      tx.user.update({
        where: { id: userId },
        data:  { qubitBalance: newBalance }
      }),
      tx.qubitLedger.create({ data: {
        userId, amount, balance: newBalance,
        type:          amount > 0 ? 'EARN' : 'SPEND',
        reason:        reason as any,
        refId,         idempotencyKey
      }})
    ])

    return ledger
  }, { isolationLevel: 'Serializable' })
}

export const qubitWorker = new Worker('qubra_qubit', async (job) => {
  const { userId, amount, reason, refId, idempotencyKey } = job.data
  return transactQubits(userId, amount, reason, refId, idempotencyKey)
}, { connection: connection as any, concurrency: 10 })
