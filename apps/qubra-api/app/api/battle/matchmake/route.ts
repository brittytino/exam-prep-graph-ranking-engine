// apps/qubra-api/app/api/battle/matchmake/route.ts
import { NextRequest } from 'next/server';
import { handleError } from '@/src/common/http';
import { BattleController } from '@/src/modules/battle/battleController';

export async function POST(request: NextRequest) {
  try {
    return await BattleController.matchmake(request);
  } catch (e) {
    return handleError(e, 'Failed to matchmake');
  }
}
