import { NextRequest } from 'next/server';
import { handleError, ok } from '@/src/common/http';
import { requireSession } from '@/src/common/auth';
import * as BattleService from '@/src/modules/battle/battleService';

// GET /api/battle/[id]/result
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireSession(request);
    const { id }  = await params;
    const result  = await BattleService.getResult(id, session.sub);
    return ok(result);
  } catch (e) {
    return handleError(e, 'Failed to fetch battle result');
  }
}
