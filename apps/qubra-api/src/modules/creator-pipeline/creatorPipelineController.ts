import { NextRequest } from 'next/server';
import { requireSession } from '@/src/common/auth';
import { ok, created, handleError } from '@/src/common/http';
import * as CreatorPipelineService from './creatorPipelineService';
import { z } from 'zod';

export class CreatorPipelineController {
  // POST /api/creator/upload/excel  or  /api/creator/upload/ocr
  static async upload(request: NextRequest, sourceType: 'EXCEL_UPLOAD' | 'OCR_UPLOAD') {
    const session = await requireSession(request, ['creator', 'admin']);

    const body = await request.json();
    const { fileUrl } = z.object({ fileUrl: z.string().url() }).parse(body);

    const batch = await CreatorPipelineService.createUploadBatch(session.sub, sourceType, fileUrl);
    return created({ batchId: batch.id, status: batch.status });
  }

  // GET /api/creator/batches
  static async listBatches(request: NextRequest) {
    const session = await requireSession(request, ['creator', 'admin']);
    const batches = await CreatorPipelineService.listBatches(session.sub);
    return ok(batches);
  }

  // GET /api/creator/batches/:id
  static async getBatch(request: NextRequest, batchId: string) {
    const session = await requireSession(request, ['creator', 'admin']);
    const batch   = await CreatorPipelineService.getBatchDetail(session.sub, batchId);
    return ok(batch);
  }

  // POST /api/creator/questions/generate-pdf
  static async generatePdf(request: NextRequest) {
    const session = await requireSession(request, ['creator', 'admin']);
    const body = await request.json();
    const { questionIds } = z.object({ questionIds: z.array(z.string()).min(1) }).parse(body);
    const result = await CreatorPipelineService.enqueuePdfGeneration(session.sub, questionIds);
    return created(result);
  }
}
