import { NextRequest } from 'next/server';
import { handleError } from '@/src/common/http';
import { FlashController } from '@/src/modules/flash/flashController';

// GET /api/flash/history
export async function GET(request: NextRequest) {
  try {
    return await FlashController.history(request);
  } catch (e) {
    return handleError(e, 'Failed to fetch flash history');
  }
}
