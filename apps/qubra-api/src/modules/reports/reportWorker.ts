import { Worker, Job } from 'bullmq';
import { createRedisConnection, QUEUE_NAMES } from '@/src/jobs/queues';
import { createLogger } from '@/src/common/logger';
import prisma from '@/src/common/prisma';
import { transporter } from '@/src/common/mailer';
import { env } from '@/src/config/env';

const log = createLogger('report-worker');
const redisConnection = createRedisConnection();

export const reportWorker = new Worker(
  QUEUE_NAMES.CRON, // Use CRON queue for scheduled reports
  async (job: Job) => {
    // Process scheduled reports that are due
    const now = new Date();
    log.info('Checking for due scheduled reports');

    const dueReports = await prisma.scheduledReport.findMany({
      where: {
        isActive: true,
        nextRunAt: { lte: now }
      }
    });

    for (const report of dueReports) {
      log.info({ reportId: report.id }, `Generating report: ${report.name}`);
      
      try {
        // Send a simple notification email for now
        // In a full implementation, we would generate the file and attach it
        const subject = `Scheduled Report: ${report.name}`;
        const html = `
          <h2>${report.name}</h2>
          <p>This is your scheduled ${report.recurrence} report for ${report.type}.</p>
          <p>Format: ${report.format}</p>
          <p>Please log in to the admin dashboard to download the full report.</p>
        `;

        await transporter.sendMail({
          from: env.SMTP_FROM,
          to: report.adminEmail,
          subject,
          html,
        });

        // Calculate next run
        const nextRun = new Date(report.nextRunAt);
        if (report.recurrence === 'daily') nextRun.setDate(nextRun.getDate() + 1);
        else if (report.recurrence === 'weekly') nextRun.setDate(nextRun.getDate() + 7);
        else if (report.recurrence === 'monthly') nextRun.setMonth(nextRun.getMonth() + 1);
        else nextRun.setDate(nextRun.getDate() + 1); // fallback daily

        await prisma.scheduledReport.update({
          where: { id: report.id },
          data: { nextRunAt: nextRun }
        });

      } catch (err) {
        log.error({ reportId: report.id, err }, 'Failed to process scheduled report');
      }
    }
  },
  { connection: redisConnection as any, concurrency: 1 }
);

reportWorker.on('failed', (job, err) => {
  log.error({ id: job?.id, err: err.message }, 'Report job failed');
});
