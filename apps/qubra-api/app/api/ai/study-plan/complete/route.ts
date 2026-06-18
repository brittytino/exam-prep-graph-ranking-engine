import { NextRequest } from 'next/server';
import { handleError } from '@/src/common/http';
import { completeEntry } from '@/src/modules/ai-features/aiService';

// POST /api/ai/study-plan/complete
export async function POST(request: NextRequest) {
  try {
    return await completeEntry(request);
  } catch (e) {
    return handleError(e, 'Failed to mark study plan entry as complete');
  }
}
