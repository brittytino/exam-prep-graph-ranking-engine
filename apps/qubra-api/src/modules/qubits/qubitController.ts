import { NextRequest } from 'next/server';
import { requireSession } from '@/src/common/auth';
import { ok, created, fail, handleError } from '@/src/common/http';
import * as QubitService from './qubitService';
import { z } from 'zod';

export class QubitController {
  // GET /api/qubits/balance
  static async getBalance(request: NextRequest) {
    const session = await requireSession(request);
    const balance = await QubitService.getBalance(session.sub);
    return ok({ qubitBalance: balance });
  }

  // GET /api/qubits/history
  static async getHistory(request: NextRequest) {
    const session = await requireSession(request);
    const page  = parseInt(request.nextUrl.searchParams.get('page')  ?? '1');
    const limit = parseInt(request.nextUrl.searchParams.get('limit') ?? '20');
    const result = await QubitService.getHistory(session.sub, page, limit);
    return ok(result);
  }

  // POST /api/qubits/convert
  static async convertInr(request: NextRequest) {
    const session = await requireSession(request);
    const body = await request.json();
    const { amountPaise } = z.object({ amountPaise: z.number().int().positive() }).parse(body);
    const result = await QubitService.convertInrToQubits(session.sub, amountPaise);
    return created(result);
  }
}
