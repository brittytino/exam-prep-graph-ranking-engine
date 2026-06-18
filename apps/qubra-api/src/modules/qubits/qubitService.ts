import prisma from '@/src/common/prisma';
import { getRedis } from '@/src/common/redis';
import { createLogger } from '@/src/common/logger';

const log = createLogger('qubit-service');

const QUBIT_TO_PAISE_RATE = parseInt(process.env['QUBIT_TO_PAISE_RATE'] ?? '10');

// ─── Core Atomic Transaction ──────────────────────────────────────────────────

/**
 * The ONLY function that may modify qubitBalance. All earn/spend flows call this.
 * Idempotency key prevents double-credit on retries.
 */
export async function transactQubits(
  userId: string,
  amount: number,
  reason: string,
  refId?: string,
  idempotencyKey?: string,
) {
  // Idempotency guard
  if (idempotencyKey) {
    const existing = await prisma.qubitLedger.findUnique({ where: { idempotencyKey } });
    if (existing) return existing;
  }

  return prisma.$transaction(
    async (tx) => {
      const user = await tx.user.findUniqueOrThrow({
        where: { id: userId },
        select: { qubitBalance: true },
      });

      const newBalance = user.qubitBalance + amount;
      if (newBalance < 0) throw new Error('INSUFFICIENT_QUBITS');

      const [, ledger] = await Promise.all([
        tx.user.update({ where: { id: userId }, data: { qubitBalance: newBalance } }),
        tx.qubitLedger.create({
          data: {
            userId,
            amount,
            balance: newBalance,
            type: amount > 0 ? 'EARN' : 'SPEND',
            reason: reason as any,
            ...(refId !== undefined ? { refId } : {}),
            ...(idempotencyKey !== undefined ? { idempotencyKey } : {}),
          },
        }),
      ]);

      log.info({ userId, amount, reason, newBalance }, 'Qubit transaction committed');
      return ledger;
    },
    { isolationLevel: 'Serializable' },
  );
}

// ─── Balance & History ────────────────────────────────────────────────────────

export async function getBalance(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { qubitBalance: true },
  });
  return user.qubitBalance;
}

export async function getHistory(userId: string, page: number, limit: number) {
  const skip = (page - 1) * limit;
  const [entries, total] = await Promise.all([
    prisma.qubitLedger.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.qubitLedger.count({ where: { userId } }),
  ]);
  return {
    entries,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

// ─── INR → Qubit Conversion ───────────────────────────────────────────────────

export async function convertInrToQubits(userId: string, amountPaise: number) {
  if (amountPaise <= 0) throw new Error('INVALID_AMOUNT');

  const qubitsToAdd = Math.floor(amountPaise / QUBIT_TO_PAISE_RATE);
  if (qubitsToAdd < 1) throw new Error('AMOUNT_TOO_SMALL');

  // Deduct from INR wallet
  await prisma.$transaction(async (tx) => {
    const wallet = await tx.wallet.findUnique({ where: { userId } });
    if (!wallet || wallet.balancePaise < amountPaise) throw new Error('INSUFFICIENT_BALANCE');

    await tx.wallet.update({
      where: { userId },
      data: { balancePaise: { decrement: amountPaise } },
    });
  });

  // Credit Qubits atomically (idempotent)
  await transactQubits(
    userId,
    qubitsToAdd,
    'INR_CONVERT',
    undefined,
    `convert-${userId}-${Date.now()}`,
  );

  return { qubitsAdded: qubitsToAdd, amountDeducted: amountPaise };
}
