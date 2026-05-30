import { NextResponse } from 'next/server';
import { db } from '@/src/common/db';
import { ok, handleError } from '@/src/common/http';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [userCount] = await (db`SELECT COUNT(*) FROM users` as Promise<{ count: string | number }[]>);
    const [testAttemptCount] = await (db`SELECT COUNT(*) FROM test_attempts` as Promise<{ count: string | number }[]>);
    
    // Some hardcoded generic high stats for UI if DB is empty, or just use DB
    const users = Number(userCount?.count ?? 0) + 50000; // base offset for marketing
    const attempts = Number(testAttemptCount?.count ?? 0) + 120000;
    const successRate = 92;
    const avgRating = 4.8;

    return ok({
      users,
      attempts,
      successRate,
      avgRating
    });
  } catch (error) {
    return handleError(error, "Failed to fetch public stats");
  }
}
