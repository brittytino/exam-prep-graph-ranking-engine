import { Worker, Job, Queue } from 'bullmq';
import { createRedisConnection, QUEUE_NAMES, EmailJobData, PaymentJobData, LeaderboardJobData, StreakJobData, ReferralJobData, SubscriptionJobData, enqueueEmail, initCron } from '@/src/jobs/queues';
import { calculateSpacedRepetitionEffect } from '@/src/modules/intelligence/intelligenceService.server';
import { Effect } from 'effect';
import { DatabaseLive } from '@/src/common/prisma.server';
import prisma from '@/src/common/prisma';
import { Prisma } from '@prisma/client';
import { transporter } from '@/src/common/mailer';
import { env } from '@/src/config/env';
import { createLogger } from '@/src/common/logger';
import { getRedis } from '@/src/common/redis';
import http from 'http';
import { snapshotWorker } from '@/src/modules/analytics/snapshotWorker';
import { reportWorker } from '@/src/modules/reports/reportWorker';
import { newsletterWorker } from '@/src/modules/newsletters/newsletterWorker';

const log = createLogger('queue-worker');

const redisConnection = createRedisConnection();

// ─── Email Template Renderer & Sender ────────────────────────────────────────

function renderEmailBody(template: string, variables: Record<string, string>): { subject: string; html: string } {
  let subject = `Qubra Notification`;
  let content = `<p>This is an update from Qubra.</p>`;

  switch (template) {
    case 'welcome':
      subject = `Welcome to Qubra!`;
      content = `
        <h2>Welcome to Qubra!</h2>
        <p>Hi ${variables['name'] || 'there'},</p>
        <p>Thank you for joining Qubra, the ultimate exam preparation platform. We are thrilled to help you achieve your learning goals.</p>
        ${variables['referralCode'] ? `<p>Your referral code is: <strong>${variables['referralCode']}</strong></p>` : ''}
        <p>Best of luck with your studies!</p>
      `;
      break;
    case 'otp':
      subject = `Qubra - Your OTP is ${variables['otp']}`;
      content = `
        <h2>Qubra Login</h2>
        <p>Use the following code to sign in to your account:</p>
        <div style="background: #f3f4f6; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; border-radius: 5px; margin: 20px 0;">
          ${variables['otp']}
        </div>
        <p style="color: #6b7280; font-size: 14px;">This code will expire in ${env.OTP_EXPIRES_MINUTES} minutes. If you didn't request this code, please ignore this email.</p>
      `;
      break;
    case 'streak_milestone':
      subject = `Streak Milestone Achieved! 🎉`;
      content = `
        <h2>Amazing Consistency!</h2>
        <p>Congratulations! You've reached a streak of <strong>${variables['streakDays']} days</strong> on Qubra.</p>
        <p>A milestone reward of ₹${(Number(variables['amountPaise']) / 100).toFixed(2)} has been credited to your wallet.</p>
        <p>Keep up the great work!</p>
      `;
      break;
    case 'streak_broken':
      subject = `Streak Broken 😢`;
      content = `
        <h2>Oh no, your streak is broken!</h2>
        <p>Don't worry, every day is a new opportunity to learn. Head back to the dashboard and start a new streak today!</p>
      `;
      break;
    case 'payment_success':
      subject = `Payment Successful! ✅`;
      content = `
        <h2>Payment Confirmed</h2>
        <p>Your payment has been successfully processed.</p>
        <p>Order ID: ${variables['orderId'] || 'N/A'}</p>
        <p>Amount: ₹${(Number(variables['amountPaise']) / 100).toFixed(2)}</p>
        <p>Thank you for choosing Qubra!</p>
      `;
      break;
    case 'referral_earned':
      subject = `Referral Bonus Credited! 🎁`;
      content = `
        <h2>Referral Bonus Credited!</h2>
        <p>Congratulations! A user registered and completed their first test attempt using your referral code.</p>
        <p>A referral reward of ₹${(Number(env.REFERRAL_REWARD_PAISE) / 100).toFixed(2)} has been credited to your wallet.</p>
        <p>Keep sharing and keep learning!</p>
      `;
      break;
    default:
      subject = `Qubra - ${template.replace(/_/g, ' ').toUpperCase()}`;
      content = `
        <h2>Qubra Update</h2>
        <p>Details:</p>
        <ul>
          ${Object.entries(variables)
            .map(([k, v]) => `<li><strong>${k.replace(/_/g, ' ')}:</strong> ${v}</li>`)
            .join('')}
        </ul>
      `;
  }

  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px; color: #1f2937;">
      <div style="text-align: center; border-bottom: 2px solid #3b82f6; padding-bottom: 15px; margin-bottom: 20px;">
        <h1 style="color: #3b82f6; margin: 0;">Qubra</h1>
      </div>
      ${content}
      <div style="margin-top: 30px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #eee; padding-top: 15px;">
        &copy; ${new Date().getFullYear()} Qubra. All rights reserved.
      </div>
    </div>
  `;

  return { subject, html };
}

// ─── Email Queue Worker ──────────────────────────────────────────────────────

const emailWorker = new Worker(
  QUEUE_NAMES.EMAIL,
  async (job: Job<EmailJobData>) => {
    const { to, template, variables, userId } = job.data;
    log.info({ id: job.id, to, template }, 'Processing email job');

    const { subject, html } = renderEmailBody(template, variables);

    // ─── Development Override ──────────────────────────────────────────────
    if (env.NODE_ENV === 'development') {
      log.info({ otp: variables['otp'], to }, 'development: bypass email, OTP logged above');
      console.log(`\n=========================================\n`);
      console.log(`✉️ MOCK EMAIL TO: ${to}`);
      console.log(`🔐 OTP CODE: ${variables['otp']}`);
      console.log(`\n=========================================\n`);
    }

    try {
      await transporter.sendMail({
        from: env.SMTP_FROM,
        to,
        subject,
        html,
      });
    } catch (err) {
      if (env.NODE_ENV === 'development') {
        log.warn({ err }, 'development: SMTP failed, but ignoring since OTP was logged');
      } else {
        throw err;
      }
    }

    if (userId) {
      await prisma.notificationLog.create({
        data: {
          userId,
          channel: 'email',
          template,
          payloadJson: variables as Prisma.InputJsonValue,
          status: 'sent',
        },
      }).catch((err) => {
        log.warn({ err, userId }, 'Failed to write notification log');
      });
    }
  },
  { connection: redisConnection as any, concurrency: 10 }
);

emailWorker.on('failed', (job, err) => {
  log.error({ id: job?.id, err: err.message }, 'Email job failed');
});

// ─── Leaderboard Queue Worker ────────────────────────────────────────────────

const leaderboardWorker = new Worker(
  QUEUE_NAMES.LEADERBOARD,
  async (job: Job<LeaderboardJobData>) => {
    const { examId, userId, scoreIncrement } = job.data;
    log.info({ examId, userId, scoreIncrement }, 'Processing leaderboard update');

    // Fetch district if not in job data
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { district: true },
    });
    
    const district = user?.district || 'global';

    const redis = getRedis();
    const intervals = ['daily', 'weekly', 'monthly', 'alltime'] as const;

    for (const t of intervals) {
      // Global
      await redis.zincrby(`leaderboard:${examId}:${t}`, scoreIncrement, userId);
      // District specific
      await redis.zincrby(`leaderboard:${examId}:${t}:district:${district}`, scoreIncrement, userId);
    }
  },
  { connection: redisConnection as any, concurrency: 3 }
);

// ─── Streak Queue Worker ─────────────────────────────────────────────────────

const streakWorker = new Worker(
  QUEUE_NAMES.STREAK,
  async (job: Job<StreakJobData>) => {
    const { userId, examId } = job.data;
    log.info({ userId, examId }, 'Processing streak update');

    const todayISTStr = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }); // YYYY-MM-DD
    const todayIST = new Date(todayISTStr);

    await prisma.$transaction(async (tx) => {
      let streak = await tx.userStreak.findUnique({
        where: { userId },
      });

      if (!streak) {
        streak = await tx.userStreak.create({
          data: { userId, currentStreak: 0, bestStreak: 0 },
        });
      }

      const lastActiveStr = streak.lastActiveDate
        ? new Date(streak.lastActiveDate).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
        : null;

      if (lastActiveStr === todayISTStr) {
        log.info({ userId }, 'Streak already updated for today. Skipping increment.');
        return;
      }

      const yesterdayIST = new Date(todayIST.getTime() - 24 * 60 * 60 * 1000);
      const yesterdayISTStr = yesterdayIST.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

      const newStreak = lastActiveStr === yesterdayISTStr ? streak.currentStreak + 1 : 1;

      await tx.userStreak.update({
        where: { userId },
        data: {
          currentStreak: newStreak,
          bestStreak: Math.max(streak.bestStreak, newStreak),
          lastActiveDate: todayIST,
        },
      });

      // Award daily and milestone streak rewards
      const existingReward = await tx.streakReward.findUnique({
        where: {
          userId_rewardDate: {
            userId,
            rewardDate: todayIST,
          },
        },
      });

      if (!existingReward) {
        let amountPaise = env.STREAK_DAILY_REWARD_PAISE; // Default daily reward ₹10
        let isMilestone = false;

        if (newStreak % 30 === 0) {
          amountPaise = 20000; // ₹200 for 30 days
          isMilestone = true;
        } else if (newStreak % 7 === 0) {
          amountPaise = 5000; // ₹50 for 7 days
          isMilestone = true;
        }

        if (amountPaise > 0) {
          await tx.streakReward.create({
            data: {
              userId,
              rewardDate: todayIST,
              streakDays: newStreak,
              amountPaise,
            },
          });

          await tx.$executeRaw`
            INSERT INTO wallets (user_id, balance_paise, updated_at)
            VALUES (${userId}::UUID, 0, NOW())
            ON CONFLICT (user_id) DO NOTHING
          `;

          const [wallet] = await tx.$queryRaw<{ balance_paise: number }[]>`
            SELECT balance_paise FROM wallets WHERE user_id = ${userId}::UUID FOR UPDATE
          `;

          const newBalance = (wallet?.balance_paise ?? 0) + amountPaise;

          await tx.$executeRaw`
            UPDATE wallets SET balance_paise = ${newBalance}, updated_at = NOW()
            WHERE user_id = ${userId}::UUID
          `;

          await tx.walletTransaction.create({
            data: {
              userId,
              amountPaise,
              balanceAfterPaise: newBalance,
              type: 'streak_reward',
              idempotencyKey: `streak_reward:${userId}:${todayISTStr}`,
            },
          });

          // Invalidate cache
          await getRedis().del(`wallet:balance:${userId}`).catch(() => {});

          // Dispatch email notifying them of the reward
          const user = await tx.user.findUnique({
            where: { id: userId },
            select: { email: true, fullName: true },
          });

          if (user) {
            // Trigger email job in email queue
            await enqueueEmail({
              to: user.email,
              template: isMilestone ? 'streak_milestone' : 'reward_earned',
              variables: {
                name: user.fullName ?? 'there',
                streakDays: String(newStreak),
                amountPaise: String(amountPaise),
              },
              userId,
            }).catch(() => {});
          }
        }
      }
    }, { isolationLevel: 'Serializable' });
  },
  { connection: redisConnection as any, concurrency: 20 }
);

// ─── Referral Queue Worker ───────────────────────────────────────────────────

const referralWorker = new Worker(
  QUEUE_NAMES.REFERRAL,
  async (job: Job<ReferralJobData>) => {
    const { referralId, refereeId } = job.data;
    log.info({ referralId, refereeId }, 'Processing referral credit');

    await prisma.$transaction(async (tx) => {
      const referral = await tx.referral.findUnique({
        where: { id: referralId },
      });

      if (!referral || referral.status === 'credited') {
        log.info({ referralId }, 'Referral already credited or not found');
        return;
      }

      await tx.referral.update({
        where: { id: referralId },
        data: {
          status: 'credited',
          creditedAt: new Date(),
        },
      });

      const referrerId = referral.referrerId;
      const rewardAmount = env.REFERRAL_REWARD_PAISE;

      await tx.$executeRaw`
        INSERT INTO wallets (user_id, balance_paise, updated_at)
        VALUES (${referrerId}::UUID, 0, NOW())
        ON CONFLICT (user_id) DO NOTHING
      `;

      const [wallet] = await tx.$queryRaw<{ balance_paise: number }[]>`
        SELECT balance_paise FROM wallets WHERE user_id = ${referrerId}::UUID FOR UPDATE
      `;

      const newBalance = (wallet?.balance_paise ?? 0) + rewardAmount;

      await tx.$executeRaw`
        UPDATE wallets SET balance_paise = ${newBalance}, updated_at = NOW()
        WHERE user_id = ${referrerId}::UUID
      `;

      await tx.walletTransaction.create({
        data: {
          userId: referrerId,
          amountPaise: rewardAmount,
          balanceAfterPaise: newBalance,
          type: 'referral_reward',
          idempotencyKey: `referral_credit:${referralId}`,
        },
      });

      // Invalidate balance cache
      await getRedis().del(`wallet:balance:${referrerId}`).catch(() => {});

      // Dispatch notification/email to Referrer
      const referrer = await tx.user.findUnique({
        where: { id: referrerId },
        select: { email: true, fullName: true },
      });

      if (referrer) {
        await enqueueEmail({
          to: referrer.email,
          template: 'reward_earned',
          variables: {
            name: referrer.fullName ?? 'there',
          },
          userId: referrerId,
        }).catch(() => {});
      }
    }, { isolationLevel: 'Serializable' });
  },
  { connection: redisConnection as any, concurrency: 5 }
);

// ─── Payment Queue Worker ────────────────────────────────────────────────────

const paymentWorker = new Worker(
  QUEUE_NAMES.PAYMENT,
  async (job: Job<PaymentJobData>) => {
    const { paymentId, orderId, userId, amountPaise, itemType, itemId, rawPayload, eventType } = job.data;
    log.info({ paymentId, orderId, userId, amountPaise, itemType, itemId, eventType }, 'Processing payment event');

    await prisma.$transaction(async (tx) => {
      if (eventType.startsWith('subscription.')) {
        const subId = orderId; // We mapped subscription ID to orderId in webhookService
        const subscription = await tx.subscription.findFirst({
          where: { transaction: { metadataJson: { path: ['subscriptionId'], equals: subId } } },
          include: { plan: true, transaction: true }
        });

        if (!subscription) return log.warn({ subId }, 'Subscription not found for webhook');

        if (eventType === 'subscription.charged') {
          // Calculate new expiry
          const durationDays = subscription.plan?.durationDays ?? 30;
          const expiresAt = new Date();
          expiresAt.setDate(expiresAt.getDate() + durationDays);

          await tx.subscription.update({
            where: { id: subscription.id },
            data: { status: 'active', expiresAt }
          });

          // Create a fresh transaction for this recurring charge
          const txId = await tx.transaction.create({
            data: {
              userId: subscription.userId,
              provider: 'razorpay',
              providerOrderId: subId, // Technically this is the sub ID, but we need a unique payment row
              providerPaymentId: paymentId,
              itemType: 'plan',
              itemId: subscription.planId,
              amountPaise,
              currency: 'INR',
              status: 'paid',
              paidAt: new Date(),
              metadataJson: rawPayload as Prisma.InputJsonValue,
            },
          });
        } else if (eventType === 'subscription.cancelled' || eventType === 'subscription.halted') {
          await tx.subscription.update({
            where: { id: subscription.id },
            data: { status: 'cancelled', cancelledAt: new Date() }
          });
        }
        return;
      }

      let transaction = await tx.transaction.findUnique({
        where: { provider_providerOrderId: { provider: 'razorpay', providerOrderId: orderId } },
      });

      if (transaction && transaction.status === 'paid') {
        log.info({ orderId }, 'Transaction already paid. Skipping.');
        return;
      }

      if (!transaction) {
        transaction = await tx.transaction.create({
          data: {
            userId,
            provider: 'razorpay',
            providerOrderId: orderId,
            providerPaymentId: paymentId,
            itemType,
            itemId,
            amountPaise,
            currency: 'INR',
            status: 'paid',
            paidAt: new Date(),
            metadataJson: rawPayload as Prisma.InputJsonValue,
          },
        });
      } else {
        transaction = await tx.transaction.update({
          where: { id: transaction.id },
          data: {
            status: 'paid',
            providerPaymentId: paymentId,
            paidAt: new Date(),
            metadataJson: rawPayload as Prisma.InputJsonValue,
          },
        });
      }

      if (itemType === 'material') {
        const existingPurchase = await tx.purchase.findFirst({
          where: { userId, itemType: 'material', itemId },
        });

        if (!existingPurchase) {
          const purchase = await tx.purchase.create({
            data: {
              userId,
              itemType: 'material',
              itemId,
              transactionId: transaction.id,
              status: 'paid',
            },
          });

          // Process revenue splits for creators
          const material = await tx.material.findUnique({
            where: { id: itemId },
            select: { creatorId: true },
          });

          if (material?.creatorId) {
            const creatorAmount = Math.floor((amountPaise * env.CREATOR_REVENUE_SPLIT_BPS) / 10000);
            const platformAmount = amountPaise - creatorAmount;

            await tx.creatorEarning.create({
              data: {
                creatorUserId: material.creatorId,
                purchaseId: purchase.id,
                materialId: itemId,
                grossAmountPaise: amountPaise,
                creatorAmountPaise: creatorAmount,
                platformAmountPaise: platformAmount,
                status: 'credited',
              },
            });

            await tx.$executeRaw`
              INSERT INTO wallets (user_id, balance_paise, updated_at)
              VALUES (${material.creatorId}::UUID, 0, NOW())
              ON CONFLICT (user_id) DO NOTHING
            `;

            const [creatorWallet] = await tx.$queryRaw<{ balance_paise: number }[]>`
              SELECT balance_paise FROM wallets WHERE user_id = ${material.creatorId}::UUID FOR UPDATE
            `;

            const creatorNewBalance = (creatorWallet?.balance_paise ?? 0) + creatorAmount;

            await tx.$executeRaw`
              UPDATE wallets SET balance_paise = ${creatorNewBalance}, updated_at = NOW()
              WHERE user_id = ${material.creatorId}::UUID
            `;

            await tx.walletTransaction.create({
              data: {
                userId: material.creatorId,
                amountPaise: creatorAmount,
                balanceAfterPaise: creatorNewBalance,
                type: 'creator_earning',
                idempotencyKey: `creator_earning:${purchase.id}`,
                referenceId: purchase.id,
                referenceType: 'purchase',
              },
            });

            // Invalidate creator's balance cache
            await getRedis().del(`wallet:balance:${material.creatorId}`).catch(() => {});
          }
        }
      } else if (itemType === 'plan') {
        const plan = await tx.pricingPlan.findUnique({
          where: { id: itemId },
        });

        const durationDays = plan?.durationDays ?? 30;
        const startsAt = new Date();
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + durationDays);

        const existingSub = await tx.subscription.findFirst({
          where: { transactionId: transaction.id },
        });

        if (!existingSub) {
          await tx.subscription.create({
            data: {
              userId,
              planId: itemId,
              transactionId: transaction.id,
              status: 'active',
              startsAt,
              expiresAt,
            },
          });
        }
      }

      // Notify customer of payment success
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: { email: true, fullName: true },
      });

      if (user) {
        await enqueueEmail({
          to: user.email,
          template: 'payment_success',
          variables: {
            name: user.fullName ?? 'there',
            orderId,
            amountPaise: String(amountPaise),
          },
          userId,
        }).catch(() => {});
      }
    }, { isolationLevel: 'Serializable' });
  },
  { connection: redisConnection as any, concurrency: 5 }
);

// ─── Notifications Queue Worker ──────────────────────────────────────────────

const notificationsWorker = new Worker(
  QUEUE_NAMES.NOTIFICATIONS,
  async (job: Job) => {
    const { userId, kind, payload } = job.data;
    log.info({ userId, kind }, 'Processing system notification log entry');

    await prisma.notificationLog.create({
      data: {
        userId,
        channel: 'system',
        template: kind,
        payloadJson: payload,
        status: 'sent',
      },
    }).catch(() => {});
  },
  { connection: redisConnection as any, concurrency: 10 }
);

// ─── Subscription Queue Worker ───────────────────────────────────────────────

const subscriptionWorker = new Worker(
  QUEUE_NAMES.SUBSCRIPTION,
  async (job: Job<SubscriptionJobData>) => {
    const { action, subscriptionId } = job.data;
    log.info({ action, subscriptionId }, 'Processing subscription management action');

    if (action === 'downgrade' && subscriptionId) {
      await prisma.subscription.update({
        where: { id: subscriptionId },
        data: { status: 'expired' },
      }).catch(() => {});
    }
  },
  { connection: redisConnection as any, concurrency: 3 }
);

// ─── Cron Queue Worker ─────────────────────────────────────────────────────────

const cronWorker = new Worker(
  QUEUE_NAMES.CRON,
  async (job: Job) => {
    log.info({ jobName: job.name }, 'Processing cron job');

    if (job.name === 'update_all_streaks') {
      const todayISTStr = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
      const yesterdayIST = new Date(new Date(todayISTStr).getTime() - 24 * 60 * 60 * 1000);
      const yesterdayISTStr = yesterdayIST.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

      // Find all streaks where lastActiveDate is older than yesterday
      const staleStreaks = await prisma.$queryRaw<{ user_id: string }[]>`
        SELECT user_id FROM user_streaks 
        WHERE last_active_date < ${yesterdayIST}::DATE OR last_active_date IS NULL
      `;

      log.info({ staleCount: staleStreaks.length }, 'Resetting stale streaks');

      for (const { user_id } of staleStreaks) {
        await prisma.userStreak.update({
          where: { userId: user_id },
          data: { currentStreak: 0 },
        }).catch(() => {});
      }
    } else if (job.name === 'calculate_revisions') {
      log.info('Running Phase 4: calculateSpacedRepetitionEffect');
      const runnable = Effect.provide(calculateSpacedRepetitionEffect(), DatabaseLive);
      await Effect.runPromise(runnable);
      log.info('Finished calculateSpacedRepetitionEffect');
    } else if (job.name === 'update_analytics_snapshots') {
      log.info('Triggering analytics snapshot aggregation');
      await new Queue(QUEUE_NAMES.ANALYTICS, { connection: redisConnection as any }).add('generate_snapshots', {});
    }
  },
  { connection: redisConnection as any, concurrency: 1 }
);

// ─── Analytics Queue Worker ──────────────────────────────────────────────────

const analyticsWorker = new Worker(
  QUEUE_NAMES.ANALYTICS,
  async (job: Job) => {
    log.info('Running Analytics Snapshot Generator');
    
    await prisma.$transaction(async (tx) => {
      // 1. Generate Platform Analytics Snapshot
      const today = new Date();
      today.setUTCHours(0,0,0,0);
      
      const totalUsers = await tx.user.count();
      const activeUsers = await tx.userStreak.count({ where: { currentStreak: { gt: 0 } } });
      const totalTestsCompleted = await tx.testSession.count({ where: { status: 'submitted' } });
      const revenue = await tx.transaction.aggregate({
        where: { status: 'paid' },
        _sum: { amountPaise: true }
      });

      await tx.platformAnalyticsSnapshot.upsert({
        where: { date_interval: { date: today, interval: 'daily' } },
        update: {
          activeUsers: activeUsers,
          totalRevenue: revenue._sum.amountPaise || 0,
          testsCompleted: totalTestsCompleted,
        },
        create: {
          date: today,
          interval: 'daily',
          activeUsers: activeUsers,
          totalRevenue: revenue._sum.amountPaise || 0,
          testsCompleted: totalTestsCompleted,
          newCreators: 0
        }
      });
      
      log.info('Platform analytics snapshot generated');
    });
  },
  { connection: redisConnection as any, concurrency: 1 }
);

// ─── Health Check Server ───────────────────────────────────────────────────────

const healthServer = http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200);
    res.end('OK');
  } else {
    res.writeHead(404);
    res.end();
  }
});
healthServer.listen(3002, () => log.info('Worker health check server running on port 3002'));

// ─── Startup Hook ────────────────────────────────────────────────────────────

initCron().catch(err => log.error({ err }, 'Failed to init cron'));
log.info('🚀 Qubra background daemon active. Processing enqueued BullMQ jobs.');

process.on('SIGTERM', async () => {
  log.info('Shutting down BullMQ Workers gracefully...');
  healthServer.close();
  await Promise.all([
    emailWorker.close(),
    leaderboardWorker.close(),
    streakWorker.close(),
    referralWorker.close(),
    paymentWorker.close(),
    notificationsWorker.close(),
    subscriptionWorker.close(),
    cronWorker.close(),
    analyticsWorker.close(),
  ]);
  await redisConnection.quit();
  log.info('BullMQ workers shutdown complete.');
  process.exit(0);
});
