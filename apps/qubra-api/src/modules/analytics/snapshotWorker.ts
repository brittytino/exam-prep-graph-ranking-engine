import { Worker, Job } from 'bullmq';
import { createRedisConnection, QUEUE_NAMES } from '@/src/jobs/queues';
import { createLogger } from '@/src/common/logger';
import prisma from '@/src/common/prisma';
import { db } from '@/src/common/db';

const log = createLogger('snapshot-worker');
const redisConnection = createRedisConnection();

export const snapshotWorker = new Worker(
  QUEUE_NAMES.ANALYTICS,
  async (job: Job) => {
    const { interval } = job.data as { interval: 'daily' | 'weekly' | 'monthly' };
    log.info({ interval }, 'Processing analytics snapshots');

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 1. Process Platform Snapshots
    const activeUsersResult = await db`SELECT COUNT(DISTINCT user_id) as count FROM daily_sessions WHERE created_at >= ${today}`;
    const revenueResult = await db`SELECT SUM(amount_paise) as sum FROM transactions WHERE status = 'paid' AND created_at >= ${today}`;
    const creatorsResult = await db`SELECT COUNT(*) as count FROM creators WHERE status = 'verified' AND created_at >= ${today}`;
    const testsResult = await db`SELECT COUNT(*) as count FROM test_sessions WHERE status = 'submitted' AND created_at >= ${today}`;

    const activeUsers = Number((activeUsersResult[0] as any)?.count || 0);
    const totalRevenue = Number((revenueResult[0] as any)?.sum || 0);
    const newCreators = Number((creatorsResult[0] as any)?.count || 0);
    const testsCompleted = Number((testsResult[0] as any)?.count || 0);

    await prisma.platformAnalyticsSnapshot.upsert({
      where: {
        date_interval: {
          date: today,
          interval
        }
      },
      update: {
        activeUsers,
        totalRevenue,
        newCreators,
        testsCompleted
      },
      create: {
        date: today,
        interval,
        activeUsers,
        totalRevenue,
        newCreators,
        testsCompleted
      }
    });

    log.info({ activeUsers, totalRevenue, newCreators, testsCompleted }, 'Platform snapshot saved');

    // 2. Process User Snapshots (chunked to avoid memory issues)
    // For MVP, we'll process users who had a session today
    const activeUserIdsResult = await db`SELECT DISTINCT user_id FROM daily_sessions WHERE created_at >= ${today}`;
    const userIds = activeUserIdsResult.map((r: any) => r.user_id as string);

    for (const userId of userIds) {
      // Get score and accuracy from recent test attempts
      const attempts = await db`
        SELECT score, max_score, accuracy 
        FROM test_attempts 
        WHERE user_id = ${userId} 
        ORDER BY created_at DESC 
        LIMIT 10
      `;

      let score = 0;
      let accuracy = 0;
      if (attempts.length > 0) {
        score = attempts.reduce((acc, row: any) => acc + Number(row.score || 0), 0) / attempts.length;
        accuracy = attempts.reduce((acc, row: any) => acc + Number(row.accuracy || 0), 0) / attempts.length;
      }

      // Time spent from sessions
      const sessions = await db`
        SELECT SUM(duration_seconds) as total_time 
        FROM daily_sessions 
        WHERE user_id = ${userId} AND created_at >= ${today}
      `;
      const timeSpentSeconds = Number((sessions[0] as any)?.total_time || 0);

      // Weak topics
      const weakTopics = await db`
        SELECT t.name_en, uts.accuracy 
        FROM user_topic_stats uts
        JOIN topics t ON t.id = uts.topic_id
        WHERE uts.user_id = ${userId}
        ORDER BY uts.accuracy ASC
        LIMIT 5
      `;

      // Mastery (overall accuracy per subject maybe?)
      const mastery = await db`
        SELECT s.name_en, AVG(uts.accuracy) as avg_acc
        FROM user_topic_stats uts
        JOIN topics t ON t.id = uts.topic_id
        JOIN subjects s ON s.id = t.subject_id
        WHERE uts.user_id = ${userId}
        GROUP BY s.id
      `;

      await prisma.userAnalyticsSnapshot.upsert({
        where: {
          userId_date_interval: {
            userId,
            date: today,
            interval
          }
        },
        update: {
          score,
          accuracy,
          timeSpentSeconds,
          weakTopicsJson: weakTopics as any,
          masteryJson: mastery as any
        },
        create: {
          userId,
          date: today,
          interval,
          score,
          accuracy,
          timeSpentSeconds,
          weakTopicsJson: weakTopics as any,
          masteryJson: mastery as any
        }
      });
    }

    log.info(`Processed user snapshots for ${userIds.length} users`);
  },
  { connection: redisConnection as any, concurrency: 1 }
);

snapshotWorker.on('failed', (job, err) => {
  log.error({ id: job?.id, err: err.message }, 'Snapshot job failed');
});
