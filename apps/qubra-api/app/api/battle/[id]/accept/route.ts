import { NextRequest } from 'next/server';
import { handleError, ok } from '@/src/common/http';
import { requireSession } from '@/src/common/auth';
import * as BattleService from '@/src/modules/battle/battleService';
import { z } from 'zod';

// POST /api/battle/[id]/accept
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireSession(request);
    const { id }  = await params;
    const result  = await BattleService.acceptChallenge(id, session.sub);
    return ok(result);
  } catch (e) {
    return handleError(e, 'Failed to accept battle');
  }
}
