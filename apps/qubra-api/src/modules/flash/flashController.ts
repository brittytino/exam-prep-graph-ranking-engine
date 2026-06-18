import { NextRequest } from 'next/server';
import { requireSession } from '@/src/common/auth';
import { ok, created, handleError } from '@/src/common/http';
import * as FlashService from './flashService';
import { z } from 'zod';

export class FlashController {
  // GET /api/flash/today
  static async getToday(request: NextRequest) {
    const session = await requireSession(request);
    const data    = await FlashService.getTodayChallenge(session.sub);
    return ok(data);
  }

  // POST /api/flash/start
  static async start(request: NextRequest) {
    const session = await requireSession(request);
    const data    = await FlashService.startAttempt(session.sub);
    return created(data);
  }

  // POST /api/flash/submit
  static async submit(request: NextRequest) {
    const session = await requireSession(request);
    const body = await request.json();
    const { flashId, answers, district } = z.object({
      flashId:  z.string(),
      district: z.string().optional(),
      answers:  z.array(z.object({
        questionId:  z.string(),
        selected:    z.number().int().min(0).max(3), // 0=A, 1=B, 2=C, 3=D
        timeTakenMs: z.number().int().nonnegative(),
      })),
    }).parse(body);

    const result = await FlashService.submitAttempt(session.sub, flashId, answers, district);
    return ok(result);
  }

  // GET /api/flash/leaderboard
  static async leaderboard(request: NextRequest) {
    const session  = await requireSession(request);
    const district = request.nextUrl.searchParams.get('district') ?? undefined;
    const data     = await FlashService.getLeaderboard(session.sub, district);
    return ok(data);
  }

  // GET /api/flash/history
  static async history(request: NextRequest) {
    const session = await requireSession(request);
    const data    = await FlashService.getHistory(session.sub);
    return ok(data);
  }
}
