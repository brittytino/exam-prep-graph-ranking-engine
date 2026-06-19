// apps/qubra-api/src/modules/results/resultsController.ts
import { NextRequest } from 'next/server';
import { requireSession } from '@/src/common/auth';
import { ok, created, handleError } from '@/src/common/http';
import * as ResultsService from './resultsService';
import { z } from 'zod';

const submitSchema = z.object({
  examId:      z.string().optional(),
  examName:    z.string().min(2),
  postName:    z.string().optional(),
  district:    z.string().min(2),
  category:    z.enum(['OC', 'BC', 'MBC', 'SC', 'ST']).optional().default('OC'),
  score:       z.number().optional(),
  year:        z.number().int().optional(),
  testimonial: z.string().optional(),
  allowPublic: z.boolean().optional().default(true),
});

export class ResultsController {
  // GET /api/results
  static async list(request: NextRequest) {
    const { searchParams } = request.nextUrl;
    const filters: { examId?: string; district?: string; year?: number } = {};
    const e = searchParams.get('examId');
    if (e) filters.examId = e;
    const d = searchParams.get('district');
    if (d) filters.district = d;
    const y = searchParams.get('year');
    if (y) filters.year = parseInt(y);

    const data = await ResultsService.listResults(filters);
    return ok(data);
  }

  // POST /api/results
  static async submit(request: NextRequest) {
    const session = await requireSession(request);
    const body    = submitSchema.parse(await request.json());
    const data    = await ResultsService.submitResult(session.sub, body);
    return created(data);
  }

  // POST /api/results/verify/:id
  static async verify(request: NextRequest, resultId: string) {
    await requireSession(request, ['admin']);
    const data = await ResultsService.verifyResult(resultId);
    return ok(data);
  }
}
