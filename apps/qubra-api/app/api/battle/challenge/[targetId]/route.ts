import { NextRequest } from 'next/server';
import { handleError } from '@/src/common/http';
import { requireSession } from '@/src/common/auth';
import { created, ok } from '@/src/common/http';
import * as BattleService from '@/src/modules/battle/battleService';
import { z } from 'zod';

// POST /api/battle/challenge/[targetId]
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ targetId: string }> },
) {
  try {
    const session  = await requireSession(request);
    const { targetId } = await params;
    const body     = await request.json();
    const { examId } = z.object({ examId: z.string() }).parse(body);
    const result   = await BattleService.challengeUser(session.sub, targetId, examId);
    return created(result);
  } catch (e) {
    return handleError(e, 'Failed to create battle challenge');
  }
}
