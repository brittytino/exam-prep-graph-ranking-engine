// apps/qubra-api/app/api/results/route.ts
import { NextRequest } from 'next/server';
import { handleError } from '@/src/common/http';
import { ResultsController } from '@/src/modules/results/resultsController';

export async function GET(request: NextRequest) {
  try {
    return await ResultsController.list(request);
  } catch (e) {
    return handleError(e, 'Failed to fetch results');
  }
}

export async function POST(request: NextRequest) {
  try {
    return await ResultsController.submit(request);
  } catch (e) {
    return handleError(e, 'Failed to submit result');
  }
}
