import { NextRequest } from 'next/server';
import { handleError } from '@/src/common/http';
import { FlashController } from '@/src/modules/flash/flashController';

// GET /api/flash/leaderboard
export async function GET(request: NextRequest) {
  try {
    return await FlashController.leaderboard(request);
  } catch (e) {
    return handleError(e, 'Failed to fetch flash leaderboard');
  }
}
