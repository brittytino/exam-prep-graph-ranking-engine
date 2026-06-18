// packages/workers/queues.ts — single source of truth for all queues
import { Queue } from 'bullmq'
import Redis from 'ioredis'

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379'

export const connection = new Redis(redisUrl, {
  maxRetriesPerRequest: null
})

const q = (name: string) => new Queue(name, { connection: connection as any })

export const queues = {
  // ── Existing queues ──────────────────────────────────────────────────
  payment:        q('qubra_payment'),
  email:          q('qubra_email'),
  leaderboard:    q('qubra_leaderboard'),
  streak:         q('qubra_streak'),
  analytics:      q('qubra_analytics'),
  notifications:  q('qubra_notifications'),
  referral:       q('qubra_referral'),
  cron:           q('qubra_cron'),
  // ── New queues ──────────────────────────────────────────────────────────
  qubit:          q('qubra_qubit'),
  flash:          q('qubra_flash'),
  battle:         q('qubra_battle'),
  currentAffairs: q('qubra_current_affairs'),
  ocrPipeline:    q('qubra_ocr_pipeline'),
  dedup:          q('qubra_dedup'),
  aiQuality:      q('qubra_ai_quality'),
  pdfGen:         q('qubra_pdf_gen'),
  studyPlan:      q('qubra_study_plan'),
  tnpscAlerts:    q('qubra_tnpsc_alerts'),
  shareCard:      q('qubra_share_card'),
  achievements:   q('qubra_achievements'),
  parentDigest:   q('qubra_parent_digest'),
}
