// apps/qubra-api/src/modules/achievements/achievementsController.ts
import { NextRequest } from 'next/server';
import { requireSession } from '@/src/common/auth';
import { ok, created, handleError } from '@/src/common/http';
import * as AchievementsService from './achievementsService';

export class AchievementsController {
  // GET /api/achievements/my
  static async getMyAchievements(request: NextRequest) {
    const session = await requireSession(request);
    const data    = await AchievementsService.getMyAchievements(session.sub);
    return ok(data);
  }

  // POST /api/achievements/share/:id
  static async getShareUrl(request: NextRequest, achievementId: string) {
    const session = await requireSession(request);
    const data    = await AchievementsService.getOrCreateShareUrl(session.sub, achievementId);
    return ok(data);
  }
}
