import { Queue, Worker, QueueEvents, Job } from 'bullmq';
import IORedis from 'ioredis';
import { env } from '@/src/config/env';
import { Redacted } from 'effect';
import { createLogger } from '@/src/common/logger';

const log = createLogger('queue');

// ─── Redis Connection ─────────────────────────────────────────────────────────

export function createRedisConnection() {
  const url = new URL(Redacted.value(env.REDIS_URL));
  return new IORedis({
    host: url.hostname,
    port: parseInt(url.port || '6379'),
    password: url.password || undefined,
    maxRetriesPerRequest: null, // Required by BullMQ
    enableReadyCheck: false,
    lazyConnect: false,
    retryStrategy(times: number) {
      const delay = Math.min(times * 100, 3000);
      log.warn({ attempt: times, delayMs: delay }, 'Redis reconnecting');
      return delay;
    },
  });
}

// ─── Queue Names ──────────────────────────────────────────────────────────────

export const QUEUE_NAMES = {
  PAYMENT: 'qubra_payment',
  EMAIL: 'qubra_email',
  LEADERBOARD: 'qubra_leaderboard',
  STREAK: 'qubra_streak',
  NOTIFICATIONS: 'qubra_notifications',
  ANALYTICS: 'qubra_analytics',
  REFERRAL: 'qubra_referral',
  SUBSCRIPTION: 'qubra_subscription',
  CRON: 'qubra_cron',
  REVISION: 'qubra_revision',
} as const;

export type QueueName = (typeof QUEUE_NAMES)[keyof typeof QUEUE_NAMES];

// ─── Queue Configurations ────────────────────────────────────────────────────

const QUEUE_CONFIGS: Record<QueueName, {
  concurrency: number;
  retries: number;
  backoffType: 'exponential' | 'fixed';
  backoffDelay: number;
  priority: number;
}> = {
  [QUEUE_NAMES.PAYMENT]:       { concurrency: 5,  retries: 3, backoffType: 'exponential', backoffDelay: 1000, priority: 10 },
  [QUEUE_NAMES.EMAIL]:         { concurrency: 10, retries: 3, backoffType: 'fixed',       backoffDelay: 5000, priority: 5  },
  [QUEUE_NAMES.LEADERBOARD]:   { concurrency: 3,  retries: 2, backoffType: 'exponential', backoffDelay: 1000, priority: 3  },
  [QUEUE_NAMES.STREAK]:        { concurrency: 20, retries: 2, backoffType: 'exponential', backoffDelay: 500,  priority: 3  },
  [QUEUE_NAMES.NOTIFICATIONS]: { concurrency: 10, retries: 3, backoffType: 'fixed',       backoffDelay: 2000, priority: 2  },
  [QUEUE_NAMES.ANALYTICS]:     { concurrency: 2,  retries: 1, backoffType: 'fixed',       backoffDelay: 1000, priority: 1  },
  [QUEUE_NAMES.REFERRAL]:      { concurrency: 5,  retries: 3, backoffType: 'exponential', backoffDelay: 2000, priority: 2  },
  [QUEUE_NAMES.SUBSCRIPTION]:  { concurrency: 3,  retries: 3, backoffType: 'exponential', backoffDelay: 2000, priority: 4  },
  [QUEUE_NAMES.CRON]:          { concurrency: 1,  retries: 3, backoffType: 'exponential', backoffDelay: 5000, priority: 5  },
  [QUEUE_NAMES.REVISION]:      { concurrency: 2,  retries: 3, backoffType: 'exponential', backoffDelay: 5000, priority: 5  },
};

// ─── Queue Factory ────────────────────────────────────────────────────────────

const queues = new Map<QueueName, Queue>();

export function getQueue(name: QueueName): Queue {
  if (queues.has(name)) return queues.get(name)!;

  const connection = createRedisConnection();
  const queue = new Queue(name, {
    connection: connection as any,
    defaultJobOptions: {
      removeOnComplete: { count: 1000, age: 86400 },  // Keep 1000 completed, max 24h
      removeOnFail: { count: 5000, age: 604800 },     // Keep 5000 failed, max 7d
    },
  });

  queues.set(name, queue);
  return queue;
}

// ─── Job Enqueue Helpers ──────────────────────────────────────────────────────

export type EmailJobData = {
  to: string;
  template: EmailTemplate;
  variables: Record<string, string>;
  userId?: string;
};

export type EmailTemplate =
  | 'welcome'
  | 'otp'
  | 'streak_broken'
  | 'streak_milestone'
  | 'reward_earned'
  | 'test_result'
  | 'subscription_expiry'
  | 'subscription_renewed'
  | 'subscription_cancelled'
  | 'creator_approved'
  | 'creator_rejected'
  | 'withdrawal_processed'
  | 'payment_success'
  | 'payment_failed'
  | 'material_update'
  | 'login_new_device'
  | 'account_suspended';

export type PaymentJobData = {
  eventType: string;
  paymentId: string;
  orderId: string;
  userId: string;
  amountPaise: number;
  itemType: string;
  itemId: string;
  rawPayload: Record<string, unknown>;
};

export type LeaderboardJobData = {
  examId: string;
  userId: string;
  scoreIncrement: number;
  type: 'daily' | 'weekly' | 'monthly' | 'alltime';
};

export type StreakJobData = {
  userId: string;
  examId: string;
};

export type ReferralJobData = {
  referralId: string;
  referrerId: string;
  refereeId: string;
};

export type SubscriptionJobData = {
  action: 'check_expiry' | 'send_reminder' | 'downgrade';
  subscriptionId?: string;
  userId?: string;
};

export async function enqueueEmail(data: EmailJobData, options?: { delay?: number }): Promise<void> {
  const queue = getQueue(QUEUE_NAMES.EMAIL);
  await queue.add('send_email', data, {
    attempts: 3,
    backoff: { type: 'fixed', delay: 5000 },
    ...(options?.delay !== undefined ? { delay: options.delay } : {}),
  });
  log.debug({ template: data.template, to: '[REDACTED]' }, 'Email job enqueued');
}

export async function enqueuePaymentProcessing(data: PaymentJobData): Promise<void> {
  const queue = getQueue(QUEUE_NAMES.PAYMENT);
  await queue.add('process_payment', data, {
    jobId: `payment:${data.paymentId}`, // Deduplication by paymentId
    attempts: 3,
    backoff: { type: 'exponential', delay: 1000 },
  });
  log.info({ paymentId: data.paymentId, eventType: data.eventType }, 'Payment job enqueued');
}

export async function enqueueLeaderboardUpdate(data: LeaderboardJobData): Promise<void> {
  const queue = getQueue(QUEUE_NAMES.LEADERBOARD);
  await queue.add('update_leaderboard', data, {
    attempts: 2,
    backoff: { type: 'exponential', delay: 1000 },
  });
}

export async function enqueueStreakUpdate(data: StreakJobData): Promise<void> {
  const queue = getQueue(QUEUE_NAMES.STREAK);
  await queue.add('update_streak', data, {
    jobId: `streak:${data.userId}:${new Date().toISOString().split('T')[0]}`, // One per user per day
    attempts: 2,
    backoff: { type: 'exponential', delay: 500 },
  });
}

export async function enqueueReferralCredit(data: ReferralJobData): Promise<void> {
  const queue = getQueue(QUEUE_NAMES.REFERRAL);
  await queue.add('credit_referral', data, {
    jobId: `referral:${data.referralId}`, // Deduplication
    attempts: 3,
    backoff: { type: 'exponential', delay: 2000 },
  });
}

export async function enqueueSubscriptionCheck(data: SubscriptionJobData): Promise<void> {
  const queue = getQueue(QUEUE_NAMES.SUBSCRIPTION);
  await queue.add('subscription_action', data, {
    attempts: 3,
    backoff: { type: 'exponential', delay: 2000 },
  });
}

// ─── Queue Monitoring ─────────────────────────────────────────────────────────

export async function getQueueHealth(): Promise<Record<string, {
  waiting: number;
  active: number;
  completed: number;
  failed: number;
}>> {
  const health: Record<string, { waiting: number; active: number; completed: number; failed: number }> = {};

  for (const [name, queue] of queues) {
    const [waiting, active, completed, failed] = await Promise.all([
      queue.getWaitingCount(),
      queue.getActiveCount(),
      queue.getCompletedCount(),
      queue.getFailedCount(),
    ]);
    health[name] = { waiting, active, completed, failed };
  }

  return health;
}

// ─── Graceful Shutdown ────────────────────────────────────────────────────────

export async function closeAllQueues(): Promise<void> {
  const closePromises = Array.from(queues.values()).map(q => q.close());
  await Promise.all(closePromises);
  queues.clear();
  log.info('All BullMQ queues closed');
}

export async function initCron(): Promise<void> {
  const cronQueue = getQueue(QUEUE_NAMES.CRON);
  await cronQueue.add('update_all_streaks', {}, {
    repeat: {
      pattern: '0 0 * * *', // Run at midnight every day
      tz: 'Asia/Kolkata'
    }
  });
  await cronQueue.add('calculate_revisions', {}, {
    repeat: {
      pattern: '0 1 * * *', // Run at 1 AM every day
      tz: 'Asia/Kolkata'
    }
  });
  log.info('Scheduled cron jobs');
}
