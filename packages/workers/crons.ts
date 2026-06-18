// packages/workers/crons.ts
import { queues } from './queues'

export async function registerCrons() {
  const jobs = [
    // ── Daily (all times IST converted to UTC) ────────────────────────────
    { q: queues.currentAffairs, name: 'scrape_news',          cron: '30 23 * * *' }, // 5:00 AM IST
    { q: queues.flash,          name: 'build_daily_challenge', cron: '0 23 * * *'  }, // 4:30 AM IST
    { q: queues.notifications,  name: 'morning_nudge',        cron: '15 1 * * *'  }, // 6:45 AM IST
    { q: queues.cron,           name: 'calculate_revisions',  cron: '30 20 * * *' }, // 2:00 AM IST
    { q: queues.cron,           name: 'snapshot_analytics',   cron: '0 21 * * *'  }, // 2:30 AM IST
    { q: queues.tnpscAlerts,    name: 'scrape_tnpsc',         cron: '30 1 * * *'  }, // 7:00 AM IST
    { q: queues.notifications,  name: 'evening_digest',       cron: '30 15 * * *' }, // 9:00 PM IST
    // ── Weekly ────────────────────────────────────────────────────────────
    { q: queues.leaderboard,    name: 'weekly_snapshot',      cron: '0 17 * * 6'  }, // Sat 10:30 PM IST
    { q: queues.studyPlan,      name: 'reschedule_plans',     cron: '30 14 * * 0' }, // Sun 8:00 PM IST
    { q: queues.parentDigest,   name: 'send_parent_digest',   cron: '30 3 * * 0'  }, // Sun 9:00 AM IST
    // ── Bi-monthly ────────────────────────────────────────────────────────
    { q: queues.payment,        name: 'creator_payouts',      cron: '0 4 1,15 * *'}, // 1st & 15th
    // ── Monthly ───────────────────────────────────────────────────────────
    { q: queues.streak,         name: 'reset_shields',        cron: '30 18 1 * *' }, // 1st of month
  ]

  for (const job of jobs) {
    try {
      await job.q.upsertJobScheduler(job.name, { pattern: job.cron }, {
        name: job.name,
        data: {},
        opts: { removeOnComplete: 50, removeOnFail: 10 }
      })
    } catch (err) {
      console.warn(`Could not upsert cron job scheduler for ${job.name}:`, err)
    }
  }
  console.log(`✓ ${jobs.length} cron jobs registered`)
}
