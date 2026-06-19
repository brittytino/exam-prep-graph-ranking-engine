// apps/qubra-api/src/modules/district/districtController.ts
import { NextRequest } from 'next/server';
import { requireSession } from '@/src/common/auth';
import { ok, ForbiddenError } from '@/src/common/http';
import * as DistrictService from './districtService';

export class DistrictController {
  static async get(request: NextRequest) {
    const session = await requireSession(request);
    const type    = request.nextUrl.searchParams.get('type') ?? 'cutoffs';

    if (type === 'cutoffs') {
      const data = await DistrictService.getCutoffs(session.sub);
      return ok(data);
    }

    if (type === 'leaderboard') {
      const data = await DistrictService.getDistrictLeaderboard(session.sub);
      return ok(data);
    }

    if (type === 'predictor') {
      const hasPro = await DistrictService.hasPro(session.sub);
      if (!hasPro) throw new ForbiddenError('PRO_REQUIRED');
      const data = await DistrictService.getPredictor(session.sub);
      return ok(data);
    }

    return ok({ error: 'Invalid type' });
  }
}
