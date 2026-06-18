import { NextRequest } from 'next/server';
import { handleError } from '@/src/common/http';
import { handleDoubt } from '@/src/modules/ai-features/aiService';

// POST /api/ai/doubt
export async function POST(request: NextRequest) {
  try {
    return await handleDoubt(request);
  } catch (e) {
    return handleError(e, 'Failed to answer doubt');
  }
}
