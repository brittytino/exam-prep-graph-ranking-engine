// apps/qubra-api/app/api/district/route.ts
import { NextRequest } from 'next/server';
import { handleError } from '@/src/common/http';
import { DistrictController } from '@/src/modules/district/districtController';

export async function GET(request: NextRequest) {
  try {
    return await DistrictController.get(request);
  } catch (e) {
    return handleError(e, 'Failed to fetch district data');
  }
}
