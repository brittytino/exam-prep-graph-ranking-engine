import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Effect } from 'effect';
import * as WalletService from '../../src/modules/wallet/walletService.server';
import * as Repo from '../../src/modules/wallet/walletRepository.server';
import { InsufficientBalanceError, InvalidAmountError, WalletNotFoundError } from '../../src/modules/wallet/walletErrors';
import { withTransaction } from '../../src/common/prisma.server';

// Mock the repository and prisma utilities
vi.mock('../../src/modules/wallet/walletRepository.server');
vi.mock('../../src/common/prisma.server', () => ({
  withTransaction: vi.fn((fn) => Effect.tryPromise({ try: () => fn({} as any), catch: (e) => e })),
}));
vi.mock('../../src/common/redis.server', () => ({
  getCache: vi.fn(() => Effect.succeed(null)),
  setCache: vi.fn(() => Effect.succeed('OK')),
  delCache: vi.fn(() => Effect.succeed(0)),
}));

describe('WalletService', () => {
  const userId = 'user-123';
  const idempotencyKey = 'idem-key-456';

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('creditWalletEffect', () => {
    it('should fail with InvalidAmountError if amount is <= 0', async () => {
      const result = await Effect.runPromiseExit(
        WalletService.creditWalletEffect({
          userId,
          amountPaise: 0,
          type: 'purchase',
          idempotencyKey
        }) as any
      );
      expect(result._tag).toBe('Failure');
      if (result._tag === 'Failure') {
        expect(result.cause._tag).toBe('Fail');
        expect((result.cause as any).error).toBeInstanceOf(InvalidAmountError);
      }
    });

    it('should successfully credit the wallet', async () => {
      vi.mocked(Repo.getWalletForUpdateTx).mockResolvedValue([{ balance_paise: 1000 }]);
      vi.mocked(Repo.checkIdempotencyTx).mockResolvedValue(null);
      vi.mocked(Repo.ensureWalletTx).mockResolvedValue(undefined as any);
      vi.mocked(Repo.updateBalanceTx).mockResolvedValue(undefined as any);
      vi.mocked(Repo.createWalletTxRecordTx).mockResolvedValue({ id: 'tx-1' } as any);

      const result = await Effect.runPromise(
        WalletService.creditWalletEffect({
          userId,
          amountPaise: 500,
          type: 'top_up',
          idempotencyKey
        }) as any
      );

      expect(Repo.getWalletForUpdateTx).toHaveBeenCalledWith(expect.anything(), userId);
      expect(Repo.updateBalanceTx).toHaveBeenCalledWith(expect.anything(), userId, 1500);
      expect(Repo.createWalletTxRecordTx).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
        balanceAfterPaise: 1500,
        amountPaise: 500
      }));
      expect(result).toEqual({ id: 'tx-1' });
    });

    it('should return existing record if idempotency key matches', async () => {
      vi.mocked(Repo.getWalletForUpdateTx).mockResolvedValue([{ balance_paise: 1000 }]);
      vi.mocked(Repo.checkIdempotencyTx).mockResolvedValue({ id: 'tx-existing' } as any);

      const result = await Effect.runPromise(
        WalletService.creditWalletEffect({
          userId,
          amountPaise: 500,
          type: 'top_up',
          idempotencyKey
        }) as any
      );

      expect(Repo.updateBalanceTx).not.toHaveBeenCalled();
      expect(result).toEqual({ id: 'tx-existing' });
    });
  });

  describe('debitWalletEffect', () => {
    it('should fail with InsufficientBalanceError if wallet does not have enough funds', async () => {
      vi.mocked(Repo.getWalletForUpdateTx).mockResolvedValue([{ balance_paise: 100 }]); // Only 100 paise
      vi.mocked(Repo.checkIdempotencyTx).mockResolvedValue(null);

      const result = await Effect.runPromiseExit(
        WalletService.debitWalletEffect({
          userId,
          amountPaise: 500,
          type: 'payout',
          idempotencyKey
        }) as any
      );
      
      expect(result._tag).toBe('Failure');
      if (result._tag === 'Failure') {
        expect((result.cause as any).error).toBeInstanceOf(InsufficientBalanceError);
      }
    });

    it('should successfully debit the wallet', async () => {
      vi.mocked(Repo.getWalletForUpdateTx).mockResolvedValue([{ balance_paise: 1000 }]);
      vi.mocked(Repo.checkIdempotencyTx).mockResolvedValue(null);
      vi.mocked(Repo.updateBalanceTx).mockResolvedValue(undefined as any);
      vi.mocked(Repo.createWalletTxRecordTx).mockResolvedValue({ id: 'tx-2' } as any);

      const result = await Effect.runPromise(
        WalletService.debitWalletEffect({
          userId,
          amountPaise: 400,
          type: 'payout',
          idempotencyKey
        }) as any
      );

      expect(Repo.updateBalanceTx).toHaveBeenCalledWith(expect.anything(), userId, 600);
      expect(Repo.createWalletTxRecordTx).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
        balanceAfterPaise: 600,
        amountPaise: -400,
        type: 'payout'
      }));
      expect(result).toEqual({ id: 'tx-2' });
    });
  });
});
