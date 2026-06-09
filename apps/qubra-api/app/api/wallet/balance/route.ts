import { NextRequest } from 'next/server';
import { handleError } from '@/src/common/http';
import { requireSession } from '@/src/common/auth';
import { WalletController } from '@/src/modules/wallet/walletController';

// GET /api/wallet/balance
export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    return await WalletController.getBalanceAndHistory(request, session.sub);
  } catch (error) {
    return handleError(error, 'Failed to fetch wallet');
  }
}
