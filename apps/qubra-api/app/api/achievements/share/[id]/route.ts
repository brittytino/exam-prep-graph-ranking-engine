// apps/qubra-api/app/api/achievements/share/[id]/route.ts
import { NextRequest } from 'next/server';
import { handleError } from '@/src/common/http';
import { AchievementsController } from '@/src/modules/achievements/achievementsController';

// POST /api/achievements/share/:id
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    return await AchievementsController.getShareUrl(request, id);
  } catch (e) {
    return handleError(e, 'Failed to get share URL');
  }
}
