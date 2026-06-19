// apps/qubra-api/src/modules/battle/battleController.ts
import { NextRequest } from 'next/server';
import { requireSession } from '@/src/common/auth';
import { ok, created, handleError } from '@/src/common/http';
import * as BattleService from './battleService';

export class BattleController {
  // POST /api/battle/matchmake
  static async matchmake(request: NextRequest) {
    const session = await requireSession(request);
    const data    = await BattleService.matchmake(session.sub);
    return created(data);
  }

  // Other endpoints like /challenge/:id, /accept, /answer are handled elsewhere or can be added here
}
