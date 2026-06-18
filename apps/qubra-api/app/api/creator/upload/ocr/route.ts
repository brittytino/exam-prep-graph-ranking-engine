import { NextRequest } from 'next/server';
import { handleError } from '@/src/common/http';
import { CreatorPipelineController } from '@/src/modules/creator-pipeline/creatorPipelineController';

// POST /api/creator/upload/ocr
export async function POST(request: NextRequest) {
  try {
    return await CreatorPipelineController.upload(request, 'OCR_UPLOAD');
  } catch (e) {
    return handleError(e, 'Failed to upload OCR file');
  }
}
