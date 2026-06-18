import { NextRequest } from 'next/server';
import { handleError } from '@/src/common/http';
import { explainQuestion } from '@/src/modules/ai-features/aiService';

// POST /api/ai/explain/[questionId]
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ questionId: string }> },
) {
  try {
    const { questionId } = await params;
    return await explainQuestion(request, questionId);
  } catch (e) {
    return handleError(e, 'Failed to explain question');
  }
}
