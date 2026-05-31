import { NextResponse } from 'next/server';
import { db } from '@/src/common/db';
import { ok, handleError } from '@/src/common/http';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [userCount] = await (db`SELECT COUNT(*) FROM users` as Promise<{ count: string | number }[]>);
    const [testAttemptCount] = await (db`SELECT COUNT(*) FROM test_attempts` as Promise<{ count: string | number }[]>);
    const [avgScoreResult] = await (db`SELECT AVG(score * 100.0 / max_score) as avg_accuracy FROM test_attempts WHERE max_score > 0` as Promise<{ avg_accuracy: string | number | null }[]>);
    
    const users = Number(userCount?.count ?? 0);
    const attempts = Number(testAttemptCount?.count ?? 0);
    const successRate = Math.round(Number(avgScoreResult?.avg_accuracy ?? 0));
    // Calculate study hours roughly as 0.5 hours per test attempt + some base
    const studyHours = Math.round(attempts * 0.5);

    return ok({
      users,
      attempts,
      successRate: successRate > 0 ? successRate : 0,
      studyHours,
      avgRating: 4.8 // Fixed rating for now until a review system is added
    });
  } catch (error) {
    return handleError(error, "Failed to fetch public stats");
  }
}

