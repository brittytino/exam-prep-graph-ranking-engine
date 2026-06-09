import { Worker, Job } from 'bullmq';
import { createRedisConnection, QUEUE_NAMES } from '@/src/jobs/queues';
import { createLogger } from '@/src/common/logger';
import prisma from '@/src/common/prisma';
import { transporter } from '@/src/common/mailer';
import { env } from '@/src/config/env';

const log = createLogger('newsletter-worker');
const redisConnection = createRedisConnection();

export const newsletterWorker = new Worker(
  QUEUE_NAMES.CRON, // Shared CRON queue
  async (job: Job) => {
    // Process scheduled newsletters
    const now = new Date();
    log.info('Checking for scheduled newsletters');

    const pendingNewsletters = await prisma.newsletter.findMany({
      where: {
        status: 'scheduled',
        scheduledAt: { lte: now }
      }
    });

    for (const newsletter of pendingNewsletters) {
      log.info({ newsletterId: newsletter.id }, `Sending newsletter: ${newsletter.subject}`);
      
      try {
        await prisma.newsletter.update({
          where: { id: newsletter.id },
          data: { status: 'sending' }
        });

        // Parse audience
        const audienceFilter = newsletter.audience as any;
        let whereClause: any = { isActive: true };
        
        if (audienceFilter.role) {
          whereClause.role = audienceFilter.role;
        }
        
        // Fetch users in chunks
        const BATCH_SIZE = 50;
        let cursor = undefined;
        let sentCount = 0;

        while (true) {
          const users: any[] = await prisma.user.findMany({
            where: whereClause,
            take: BATCH_SIZE,
            skip: cursor ? 1 : 0,
            ...(cursor ? { cursor: { id: cursor } } : {}),
            orderBy: { id: 'asc' },
            select: { id: true, email: true, fullName: true }
          });

          if (users.length === 0) break;

          cursor = users[users.length - 1].id;

          // Send emails in parallel for this batch
          await Promise.all(
            users.map(user => 
              transporter.sendMail({
                from: env.SMTP_FROM,
                to: user.email,
                subject: newsletter.subject,
                html: newsletter.contentHtml.replace('{{name}}', user.fullName || 'User'),
              }).catch(err => log.error({ userId: user.id, err }, 'Failed to send newsletter to user'))
            )
          );

          sentCount += users.length;
          log.debug(`Newsletter chunk sent to ${users.length} users`);
        }

        await prisma.newsletter.update({
          where: { id: newsletter.id },
          data: { 
            status: 'sent',
            sentAt: new Date()
          }
        });

        log.info(`Newsletter sent successfully to ${sentCount} users`);

      } catch (err) {
        log.error({ newsletterId: newsletter.id, err }, 'Failed to send newsletter');
        await prisma.newsletter.update({
          where: { id: newsletter.id },
          data: { status: 'failed' }
        });
      }
    }
  },
  { connection: redisConnection as any, concurrency: 1 }
);

newsletterWorker.on('failed', (job, err) => {
  log.error({ id: job?.id, err: err.message }, 'Newsletter job failed');
});
