import { NextRequest } from 'next/server';
import { handleError } from '@/src/common/http';
import { CreatorPipelineController } from '@/src/modules/creator-pipeline/creatorPipelineController';

// GET /api/creator/batches
export async function GET(request: NextRequest) {
  try {
    return await CreatorPipelineController.listBatches(request);
  } catch (e) {
    return handleError(e, 'Failed to list batches');
  }
}
