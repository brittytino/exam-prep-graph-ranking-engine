import { NextRequest } from 'next/server';
import { handleError } from '@/src/common/http';
import { FlashController } from '@/src/modules/flash/flashController';

// POST /api/flash/start
export async function POST(request: NextRequest) {
  try {
    return await FlashController.start(request);
  } catch (e) {
    return handleError(e, 'Failed to start flash attempt');
  }
}
