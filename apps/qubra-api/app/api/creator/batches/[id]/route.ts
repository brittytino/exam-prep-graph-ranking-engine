import { NextRequest } from 'next/server';
import { handleError } from '@/src/common/http';
import { CreatorPipelineController } from '@/src/modules/creator-pipeline/creatorPipelineController';

// GET /api/creator/batches/[id]
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    return await CreatorPipelineController.getBatch(request, id);
  } catch (e) {
    return handleError(e, 'Failed to fetch batch');
  }
}
