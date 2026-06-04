import { Effect } from 'effect';
import prisma from '@/src/common/prisma';
import { DatabaseError } from '@/src/common/errors';
import { LedgerAccountType } from '@prisma/client';

/**
 * Initializes required ledger accounts if they do not exist
 */
export const initializeSystemAccounts = Effect.tryPromise({
  try: async () => {
    const accounts = [
      { code: 'LIABILITY:USER_WALLET', name: 'User Wallets Liability', type: LedgerAccountType.liability },
      { code: 'ASSET:RAZORPAY', name: 'Razorpay Escrow Asset', type: LedgerAccountType.asset },
      { code: 'REVENUE:SUBSCRIPTION', name: 'Subscription Revenue', type: LedgerAccountType.revenue },
      { code: 'REVENUE:MATERIAL', name: 'Material Purchases Revenue', type: LedgerAccountType.revenue },
      { code: 'EXPENSE:CREATOR_PAYOUT', name: 'Creator Payout Expense', type: LedgerAccountType.expense },
      { code: 'ASSET:COMPANY_BANK', name: 'Qubra Corporate Bank', type: LedgerAccountType.asset },
      { code: 'LIABILITY:CREATOR_EARNINGS', name: 'Creator Earnings Liability', type: LedgerAccountType.liability },
    ];
    for (const acc of accounts) {
      await prisma.ledgerAccount.upsert({
        where: { code: acc.code },
        update: {},
        create: acc,
      });
    }
  },
  catch: (e) => new DatabaseError({ message: 'Database query failed', details: e })
});

export interface RecordLedgerEntryParams {
  transactionId: string;
  debitAccountCode: string;
  creditAccountCode: string;
  amountPaise: number;
  description?: string;
  metadata?: Record<string, any>;
}

export const recordLedgerEntryTx = async (tx: any, params: RecordLedgerEntryParams) => {
  const debitAccount = await tx.ledgerAccount.findUnique({ where: { code: params.debitAccountCode } });
  const creditAccount = await tx.ledgerAccount.findUnique({ where: { code: params.creditAccountCode } });

  if (!debitAccount) throw new Error(`Ledger account not found: ${params.debitAccountCode}`);
  if (!creditAccount) throw new Error(`Ledger account not found: ${params.creditAccountCode}`);

  return await tx.ledgerEntry.create({
    data: {
      transactionId: params.transactionId,
      debitAccountId: debitAccount.id,
      creditAccountId: creditAccount.id,
      amountPaise: params.amountPaise,
      description: params.description,
      metadataJson: params.metadata || {},
    }
  });
};

export const recordDoubleEntry = (params: RecordLedgerEntryParams) => Effect.tryPromise({
  try: async () => {
    return await prisma.$transaction(async (tx) => {
      return await recordLedgerEntryTx(tx, params);
    });
  },
  catch: (e) => new DatabaseError({ message: 'Database query failed', details: e })
});

export const getAccountBalance = (accountCode: string) => Effect.tryPromise({
  try: async () => {
    const account = await prisma.ledgerAccount.findUnique({ where: { code: accountCode } });
    if (!account) throw new Error(`Ledger account not found: ${accountCode}`);

    const debits = await prisma.ledgerEntry.aggregate({
      where: { debitAccountId: account.id },
      _sum: { amountPaise: true }
    });

    const credits = await prisma.ledgerEntry.aggregate({
      where: { creditAccountId: account.id },
      _sum: { amountPaise: true }
    });

    const totalDebits = debits._sum.amountPaise || 0;
    const totalCredits = credits._sum.amountPaise || 0;

    // Based on Normal Balance logic:
    // Assets & Expenses increase with Debits.
    // Liabilities, Equity, Revenue increase with Credits.
    if (['asset', 'expense'].includes(account.type)) {
      return totalDebits - totalCredits;
    } else {
      return totalCredits - totalDebits;
    }
  },
  catch: (e) => new DatabaseError({ message: 'Database query failed', details: e })
});
