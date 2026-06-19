// apps/qubra-api/app/api/achievements/route.ts
import { NextRequest } from 'next/server';
import { handleError } from '@/src/common/http';
import { AchievementsController } from '@/src/modules/achievements/achievementsController';

// GET /api/achievements/my
export async function GET(request: NextRequest) {
  try {
    return await AchievementsController.getMyAchievements(request);
  } catch (e) {
    return handleError(e, 'Failed to fetch achievements');
  }
}
