// apps/qubra-api/app/api/results/verify/[id]/route.ts
import { NextRequest } from 'next/server';
import { handleError } from '@/src/common/http';
import { ResultsController } from '@/src/modules/results/resultsController';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    return await ResultsController.verify(request, id);
  } catch (e) {
    return handleError(e, 'Failed to verify result');
  }
}
