import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Effect } from 'effect';
import * as paymentsService from '@/src/modules/payments/paymentsService.server';

vi.mock('@/src/common/redis.server', () => ({
  setCache: vi.fn(() => Effect.succeed('OK')),
  getCache: vi.fn(() => Effect.succeed(null)),
  delCache: vi.fn(() => Effect.succeed(1)),
}));

vi.mock('@/src/modules/wallet/walletService.server', () => ({
  creditWalletEffect: vi.fn(() => Effect.succeed({ id: 'wallet-tx-id' })),
}));

vi.mock('@/src/modules/ledger/service', () => ({
  recordLedgerEntryTx: vi.fn(),
  initializeSystemAccounts: vi.fn(),
}));

vi.mock('@/src/modules/payments/paymentsRepository.server', () => ({
  getMaterial: vi.fn(),
  checkMaterialPurchased: vi.fn(),
  getPlan: vi.fn(),
  createTransaction: vi.fn(() => Effect.succeed({ id: 'tx-123' })),
}));

vi.mock('@/src/config/env', () => ({
  env: {
    DATABASE_URL: 'postgres://localhost/test',
    JWT_SECRET: 'testsecret',
    APP_BASE_URL: 'http://localhost',
    WEB_BASE_URL: 'http://localhost',
    CREATOR_REVENUE_SPLIT_BPS: 7000,
    OTP_EXPIRES_MINUTES: 10,
    RAZORPAY_KEY_ID: 'test_key',
    RAZORPAY_KEY_SECRET: 'test_secret',
  }
}));

vi.mock('@/src/common/razorpay', () => ({
  getRazorpayClient: vi.fn(() => ({
    orders: {
      create: vi.fn().mockResolvedValue({ id: 'order_123' }),
    },
  })),
}));

describe('Payments Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should create order successfully for wallet topup', async () => {
    const result = await Effect.runPromise(paymentsService.createOrderEffect('user-1', {
      itemType: 'wallet_topup',
      amountPaise: 10000,
    } as any) as any);
    
    expect((result as any).orderId).toBe('order_123');
    expect((result as any).amount).toBe(10000);
  });
});
