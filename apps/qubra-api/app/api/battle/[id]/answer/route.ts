import { NextRequest } from 'next/server';
import { handleError, ok } from '@/src/common/http';
import { requireSession } from '@/src/common/auth';
import * as BattleService from '@/src/modules/battle/battleService';
import { z } from 'zod';

// POST /api/battle/[id]/answer
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireSession(request);
    const { id }  = await params;
    const body    = await request.json();
    const { questionId, selected, answeredAt } = z.object({
      questionId:  z.string(),
      selected:    z.enum(['A', 'B', 'C', 'D']),
      answeredAt:  z.number().int(),
    }).parse(body);

    const result = await BattleService.submitAnswer(id, session.sub, questionId, selected, answeredAt);
    return ok(result);
  } catch (e) {
    return handleError(e, 'Failed to submit battle answer');
  }
}
