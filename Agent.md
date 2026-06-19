# QUBRA — Complete Development Agent Guide

> **Single source of truth for AI coding agents.** Based on the actual codebase audit (587 files, 343 directories). Every instruction is grounded in what EXISTS, what is STUB, and what is MISSING.

---

## CRITICAL CONTEXT FOR AI AGENTS

**Tech stack (do not deviate):**
- Backend: Next.js App Router API routes inside `apps/qubra-api/app/api/` — NOT Express
- Frontend: Next.js App Router inside `apps/qubra-web/app/`
- Database: PostgreSQL + Prisma ORM (`packages/db`)
- Queue: RabbitMQ via `apps/qubra-api/src/common/rabbitmq.ts` — NOT BullMQ
- Cache: Redis via `apps/qubra-api/src/common/redis.server.ts`
- AI: `packages/ai/router.ts` with Gemini → OpenRouter → Anthropic fallback
- Workers: `packages/workers/` — BullMQ-based background processors
- Shared: `packages/shared/`, `packages/types/`
- Payments: Razorpay via `apps/qubra-api/src/common/razorpay.ts`
- Storage: Cloudinary via `apps/qubra-api/src/common/cloudinary.ts`

**Import pattern (always use workspace aliases):**
```typescript
import { prisma }     from '@qubra/db'
import { aiRouter }   from '@qubra/ai'
import { queues }     from '@qubra/workers'
import type { ... }   from '@qubra/types'
import { ... }        from '@qubra/shared'
```

**API route pattern (qubra-api uses Next.js route handlers):**
```typescript
// apps/qubra-api/app/api/[feature]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/src/common/auth'

export async function GET(req: NextRequest) {
  return withAuth(req, async (user) => {
    // user is the authenticated User object
    return NextResponse.json({ data: {} })
  })
}
```

**Frontend API calls (qubra-web uses lib/api/client.ts):**
```typescript
// Use existing: apps/qubra-web/lib/api/client.ts
import { apiClient } from '@/lib/api/client'
const data = await apiClient.get('/flash/today')
const data = await apiClient.post('/flash/submit', body)
```

---

## PART 1 — WHAT EXISTS (DO NOT REBUILD)

These are **fully scaffolded**. Wire them; don't rewrite.

### Backend API Routes (fully exist)
```
auth/*          — OTP, Google OAuth, 2FA, logout, me, sync
admin/*         — dashboard, users, creators, questions, materials, 
                  exams, subjects, topics, transactions, payouts, 
                  refunds, reports, coupons, notifications, 
                  newsletters, roles, activity-logs, anti-piracy,
                  creator/submissions, creator/payout, analytics,
                  overview, stats, schedule-reports, pricing-plans
ai/doubt        — AI doubt solver (wired to @qubra/ai)
ai/explain/[id] — Question explanation
ai/study-plan   — Study plan generate + complete
alerts/tnpsc    — TNPSC scraper trigger
analytics       — User analytics
battle/*        — challenge, [id]/accept, [id]/answer, [id]/result, [id]/stream
community/doubts/* — list, create, [id], [id]/answer
creator/*       — apply, batches/[id], earnings, submissions, 
                  upload/excel, upload/ocr, withdrawals
daily/*         — session, complete
dashboard       — aggregated user dashboard
exams           — exam list
flash/*         — today, start, submit, leaderboard, history
health          — health check
integrity/*     — heartbeat, stream, violation, violations
intelligence/dashboard — AI insights
leaderboard/*   — [examId], global
learning/*      — materials, downloads, revision, topic/[topicId]
marketplace     — materials marketplace
materials/*     — list, [id], bookmarks, downloads, [id]/bookmark,
                  [id]/interactions, [id]/progress
media/*         — upload, [id]/access
metrics         — platform metrics
notifications/* — list, user
onboarding/*    — step/[step], progress, complete
payments/*      — order, plans, subscriptions, verify, webhook
pods/*          — list, join, [id]
protected-content/* — session, chunk, refresh, events, terminate
public/stats    — public platform stats
qubits/*        — balance, convert, history
referral/validate — referral code validation
search          — unified search
streak          — streak data
tests/*         — available, generate, mock/products, mock/purchase,
                  [sessionId] CRUD, submit, sync
user/settings   — user settings
wallet/*        — balance, invoice, transactions
academic/graph  — curriculum graph
```

### Backend Service Modules (fully exist)
```
modules/academic, activityLogs, admin, ai-features, analytics,
auth, battle, community, coupons, creator, creator-economy,
creator-pipeline, daily-engine, dashboard, flash, integrity,
intelligence, leaderboard, learning, ledger, materials, media,
newsletters, notifications, onboarding, payments, pods,
protected-content, qubits, queue, reports, search, tests, wallet
```

### Packages (fully exist)
```
packages/ai/router.ts          — Gemini→OpenRouter→Anthropic fallback
packages/ai/prompts/index.ts   — All AI prompts
packages/workers/qubit.worker.ts
packages/workers/flash.worker.ts
packages/workers/battle.worker.ts
packages/workers/current-affairs.worker.ts
packages/workers/dedup.worker.ts
packages/workers/ocr-pipeline.worker.ts
packages/workers/pdf-gen.worker.ts
packages/workers/ai-quality.worker.ts
packages/workers/tnpsc-alerts.worker.ts
packages/workers/queues.ts
packages/workers/crons.ts
packages/workers/index.ts
packages/db/index.ts
packages/types/*.ts
packages/shared/src/*
```

### Frontend Pages (fully exist)
```
app/admin/layout.tsx, anti-piracy, [[...tab]]
app/creator/* (earnings, layout, materials, onboarding, page, submissions, upload)
app/login, app/onboarding, app/search, app/privacy, app/terms
app/test/battle, app/test/flash, app/test/live
app/user/analytics, bookmarks, community, community/[id],
         downloads, help, layout, leaderboard, learn, materials,
         page, payments, pods, pods/[id], progress, revision,
         settings, tests, wallet
```

### Frontend Components (fully exist — 70+ components)
```
components/admin/* (AdminConsole + 35 admin page components)
components/achievements/VetriVeeranShareCard.tsx
components/auth/AuthGuard.tsx
components/common/* (EmptyState, ErrorState, LoadingSkeleton)
components/Creator/Navbar/*, Creator/Pages/CreatorDashboard.tsx
components/Landing/LandingPage.tsx
components/progress/DistrictIntelligence.tsx
components/ProtectedViewer/ProtectedPDFViewer.tsx
components/tests/MockCatalog.tsx
components/User/* (UserLayout, UserSidebar, UserTopNav, 
                    NotificationPanel, GlobalSearchModal,
                    PaywallModal, ProctoringOverlays,
                    LiveTestScreen, all Page components)
```

---

## PART 2 — WHAT IS STUB / BROKEN (WIRE THESE)

These files **exist** but use **hardcoded data** or are **not connected** to the real API. This is the highest priority work.

### 2.1 Stub Pages — Must Wire to Real APIs

#### `apps/qubra-web/app/user/page.tsx` — User Dashboard
**Problem:** Likely shows mock data. Must connect to `GET /dashboard`.
```typescript
// REPLACE stub with this wiring:
'use client'
import { useEffect, useState } from 'react'
import { apiClient } from '@/lib/api/client'

export default function UserDashboard() {
  const [data, setData] = useState<any>(null)
  
  useEffect(() => {
    apiClient.get('/dashboard').then(setData)
  }, [])
  
  if (!data) return <LoadingSkeleton />
  
  // Pass to existing UserDashboard component:
  return <UserDashboardComponent data={data} />
}
```

#### `apps/qubra-web/app/user/progress/page.tsx` — Progress Page
**Problem:** `DistrictIntelligence.tsx` component exists but needs district/cutoff data wired.
```typescript
// Must fetch from: GET /intelligence/dashboard
// Component: components/progress/DistrictIntelligence.tsx already exists
// Wire: const data = await apiClient.get('/intelligence/dashboard')
// Pass: <DistrictIntelligence data={data} />
```

#### `apps/qubra-web/app/user/tests/page.tsx` — Tests Page
**Problem:** `MockCatalog.tsx` exists but mock test purchase flow not wired.
```typescript
// Must fetch: GET /tests/mock/products
// Purchase: POST /tests/mock/purchase { productId, paymentMethod: 'QUBITS'|'INR' }
// Component: components/tests/MockCatalog.tsx already exists
```

#### `apps/qubra-web/app/user/wallet/page.tsx` — Wallet Page
**Problem:** Only INR wallet shown. Qubits section missing.
```typescript
// Fetch both:
// GET /wallet/balance     → INR balance
// GET /qubits/balance     → Qubit balance + recent ledger
// GET /wallet/transactions → INR transaction history
// GET /qubits/history     → Qubit transaction history
// Action: POST /qubits/convert { amountPaise } → convert INR→Qubits
```

#### `apps/qubra-web/app/test/flash/page.tsx` — Flash Challenge Room
**Problem:** Likely stub. Needs full timed quiz implementation.

**Full implementation:**
```typescript
'use client'
import { useState, useEffect, useRef, useCallback } from 'react'
import { apiClient } from '@/lib/api/client'
import { useRouter } from 'next/navigation'

type Phase = 'loading' | 'already_done' | 'ready' | 'live' | 'submitting' | 'done'

export default function FlashChallengePage() {
  const router   = useRouter()
  const [phase, setPhase]     = useState<Phase>('loading')
  const [challenge, setChallenge] = useState<any>(null)
  const [questions, setQs]    = useState<any[]>([])
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [timeLeft, setTimeLeft] = useState(300)
  const [result, setResult]   = useState<any>(null)
  const startRef = useRef(0)
  const timerRef = useRef<NodeJS.Timeout>()

  useEffect(() => {
    apiClient.get('/flash/today').then((data: any) => {
      setChallenge(data.challenge)
      if (data.attempt) { setResult(data.attempt); setPhase('done') }
      else if (!data.challenge) setPhase('loading')
      else setPhase('ready')
    })
  }, [])

  // Countdown timer
  useEffect(() => {
    if (phase !== 'live') return
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current); handleSubmit(); return 0 }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [phase])

  const startChallenge = async () => {
    const data: any = await apiClient.post('/flash/start', {})
    setQs(data.questions)
    startRef.current = Date.now()
    setPhase('live')
  }

  const selectAnswer = (questionId: string, selected: string) => {
    const next = { ...answers, [questionId]: selected }
    setAnswers(next)
    setTimeout(() => {
      if (current < questions.length - 1) setCurrent(c => c + 1)
      else handleSubmit(next)
    }, 400)
  }

  const handleSubmit = useCallback(async (finalAnswers?: Record<string, string>) => {
    clearInterval(timerRef.current)
    setPhase('submitting')
    const res: any = await apiClient.post('/flash/submit', {
      answers: finalAnswers ?? answers,
      timeTakenMs: Date.now() - startRef.current
    })
    setResult(res)
    setPhase('done')
  }, [answers])

  const q = questions[current]

  if (phase === 'loading')     return <div className="flex h-screen items-center justify-center"><span>Loading today's challenge...</span></div>
  if (phase === 'already_done' || (phase === 'done' && result)) {
    return (
      <div className="max-w-lg mx-auto mt-20 text-center p-8">
        <div className="text-6xl mb-4">{result?.isPerfect ? '🏆' : '✅'}</div>
        <h1 className="text-2xl font-bold mb-2">Score: {result?.score}/{result?.totalQuestions}</h1>
        <p className="text-gray-400 mb-4">+{result?.qubitEarned} ◆ Qubits earned</p>
        <p className="text-sm text-gray-500 mb-6">Time: {Math.floor((result?.timeTakenMs ?? 0)/1000)}s</p>
        <button onClick={() => router.push('/user/leaderboard')}
          className="bg-orange-500 text-white px-6 py-3 rounded-xl font-semibold">
          View Leaderboard
        </button>
      </div>
    )
  }
  if (phase === 'ready') {
    return (
      <div className="max-w-lg mx-auto mt-20 text-center p-8">
        <h1 className="text-3xl font-bold mb-4">Daily Flash Challenge ⚡</h1>
        <p className="text-gray-400 mb-2">10 questions · 5 minutes · Earn Qubits</p>
        <p className="text-sm text-orange-400 mb-8">Closes at 11:59 PM tonight</p>
        <button onClick={startChallenge}
          className="bg-orange-500 text-white px-8 py-4 rounded-2xl text-lg font-bold w-full">
          Start Challenge
        </button>
      </div>
    )
  }
  if (phase === 'live' && q) {
    const mm = Math.floor(timeLeft / 60).toString().padStart(2, '0')
    const ss = (timeLeft % 60).toString().padStart(2, '0')
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <span className="text-sm text-gray-400">Q {current + 1} / {questions.length}</span>
          <span className={`font-mono text-lg font-bold ${timeLeft < 60 ? 'text-red-400' : 'text-orange-400'}`}>
            {mm}:{ss}
          </span>
        </div>
        <div className="w-full bg-gray-800 rounded-full h-1 mb-8">
          <div className="bg-orange-500 h-1 rounded-full transition-all"
               style={{ width: `${((current) / questions.length) * 100}%` }} />
        </div>
        <h2 className="text-xl font-semibold mb-8 leading-relaxed">{q.textEn}</h2>
        <div className="grid gap-3">
          {(['A','B','C','D'] as const).map(opt => (
            <button key={opt}
              onClick={() => selectAnswer(q.id, opt)}
              className={`text-left p-4 rounded-xl border transition-all
                ${answers[q.id] === opt
                  ? 'border-orange-500 bg-orange-500/10 text-orange-300'
                  : 'border-gray-700 hover:border-gray-500'}`}>
              <span className="font-bold mr-3 text-gray-400">{opt})</span>
              {q[`option${opt}En`]}
            </button>
          ))}
        </div>
      </div>
    )
  }
  return <div className="flex h-screen items-center justify-center"><span>Submitting...</span></div>
}
```

#### `apps/qubra-web/app/test/battle/page.tsx` — Battle Lobby
**Problem:** Exists but matchmaking + challenge flow not implemented.
```typescript
// Must wire:
// GET  /battle/matchmake           → find random opponent
// POST /battle/challenge/:targetId → challenge specific user
// On match found → redirect to /test/battle/[id]
```

#### `apps/qubra-web/app/user/community/page.tsx` — Doubt Forum
**Problem:** List may exist but AI instant answer on post, votes, accept not wired.
```typescript
// Wire:
// GET  /community/doubts?topicId=&status=&page= → paginated doubts
// POST /community/doubts { title, body, topicId, imageUrl? }
// Response includes aiAnswer, aiConfidence immediately
```

#### `apps/qubra-web/app/user/community/[id]/page.tsx` — Doubt Thread
**Problem:** Needs AI answer display + vote + accept answer.
```typescript
// Wire:
// GET  /community/doubts/:id     → doubt + answers + aiAnswer
// POST /community/doubts/:id/answer { body }
// POST (vote) — add to community service
```

---

## PART 3 — WHAT IS MISSING (CREATE THESE)

### 3.1 Missing Frontend Pages

#### CREATE: `apps/qubra-web/app/user/flash/page.tsx`
Flash challenge history and stats page (distinct from the test room).
```typescript
'use client'
import { useEffect, useState } from 'react'
import { apiClient } from '@/lib/api/client'

export default function FlashHistoryPage() {
  const [history, setHistory]   = useState<any[]>([])
  const [leaderboard, setLb]    = useState<any[]>([])

  useEffect(() => {
    Promise.all([
      apiClient.get('/flash/history'),
      apiClient.get('/flash/leaderboard')
    ]).then(([h, l]: any) => { setHistory(h); setLb(l.entries ?? []) })
  }, [])

  const avgScore = history.length
    ? Math.round(history.reduce((s, a) => s + a.score, 0) / history.length)
    : 0
  const streak30 = history.slice(0, 30).filter((a: any) => a.score > 0).length

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Flash Challenge ⚡</h1>
      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-gray-900 rounded-2xl p-5 text-center">
          <div className="text-3xl font-bold text-orange-400">{avgScore}/10</div>
          <div className="text-xs text-gray-500 mt-1">Average Score</div>
        </div>
        <div className="bg-gray-900 rounded-2xl p-5 text-center">
          <div className="text-3xl font-bold text-orange-400">{streak30}</div>
          <div className="text-xs text-gray-500 mt-1">Days This Month</div>
        </div>
        <div className="bg-gray-900 rounded-2xl p-5 text-center">
          <div className="text-3xl font-bold text-orange-400">
            {history.filter((a: any) => a.isPerfect).length}
          </div>
          <div className="text-xs text-gray-500 mt-1">Perfect Scores</div>
        </div>
      </div>
      {/* Take today's challenge CTA */}
      <a href="/test/flash"
        className="block w-full bg-orange-500 text-white text-center py-4 rounded-2xl font-bold text-lg mb-8 hover:bg-orange-600 transition-colors">
        Take Today's Challenge →
      </a>
      <div className="grid md:grid-cols-2 gap-6">
        {/* History */}
        <div>
          <h2 className="font-semibold mb-3 text-gray-300">Last 30 Days</h2>
          <div className="space-y-2">
            {history.map((a: any) => (
              <div key={a.id} className="flex justify-between items-center bg-gray-900 rounded-xl px-4 py-3">
                <span className="text-sm text-gray-400">
                  {new Date(a.submittedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </span>
                <span className="font-bold">{a.score}/10</span>
                <span className="text-xs text-orange-400">+{a.qubitEarned} ◆</span>
                {a.isPerfect && <span className="text-yellow-400 text-xs">PERFECT</span>}
              </div>
            ))}
          </div>
        </div>
        {/* Leaderboard */}
        <div>
          <h2 className="font-semibold mb-3 text-gray-300">Today's Top 10</h2>
          <div className="space-y-2">
            {leaderboard.slice(0, 10).map((entry: any, i: number) => (
              <div key={entry.userId} className="flex items-center gap-3 bg-gray-900 rounded-xl px-4 py-3">
                <span className={`w-6 text-center font-bold text-sm
                  ${i === 0 ? 'text-yellow-400' : i === 1 ? 'text-gray-300' : i === 2 ? 'text-amber-600' : 'text-gray-500'}`}>
                  {i + 1}
                </span>
                <span className="flex-1 text-sm">{entry.name}</span>
                <span className="font-bold text-sm">{entry.score}/10</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
```

#### CREATE: `apps/qubra-web/app/user/achievements/page.tsx`
```typescript
'use client'
import { useEffect, useState } from 'react'
import { apiClient } from '@/lib/api/client'

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState<{earned: any[], locked: any[]}>({ earned: [], locked: [] })

  useEffect(() => {
    apiClient.get('/achievements/my').then((data: any) => setAchievements(data))
  }, [])

  const share = async (id: string) => {
    const res: any = await apiClient.post(`/achievements/share/${id}`, {})
    if (res.shareCardUrl) window.open(res.shareCardUrl, '_blank')
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-2">Achievements</h1>
      <p className="text-gray-400 mb-8">{achievements.earned.length} earned · {achievements.locked.length} locked</p>
      <h2 className="font-semibold mb-4 text-green-400">Earned</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
        {achievements.earned.map((a: any) => (
          <div key={a.id} className="bg-gray-900 border border-green-500/20 rounded-2xl p-4 text-center">
            <div className="text-4xl mb-2">{a.iconEmoji ?? '🏆'}</div>
            <div className="font-semibold text-sm">{a.title}</div>
            <div className="text-xs text-gray-500 mt-1">{a.description}</div>
            {a.qubitReward > 0 && <div className="text-xs text-orange-400 mt-2">+{a.qubitReward} ◆</div>}
            <button onClick={() => share(a.id)}
              className="mt-3 text-xs text-blue-400 hover:text-blue-300">
              Share →
            </button>
          </div>
        ))}
      </div>
      <h2 className="font-semibold mb-4 text-gray-600">Locked</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {achievements.locked.map((a: any) => (
          <div key={a.id} className="bg-gray-900/50 border border-gray-800 rounded-2xl p-4 text-center opacity-50">
            <div className="text-4xl mb-2 grayscale">{a.iconEmoji ?? '🔒'}</div>
            <div className="font-semibold text-sm text-gray-500">{a.title}</div>
            <div className="text-xs text-gray-600 mt-1">{a.description}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
```

#### CREATE: `apps/qubra-web/app/user/study-plan/page.tsx`
```typescript
'use client'
import { useEffect, useState } from 'react'
import { apiClient } from '@/lib/api/client'

const TASK_COLORS: Record<string, string> = {
  STUDY:          'bg-blue-500/20 border-blue-500/40 text-blue-300',
  REVISE:         'bg-purple-500/20 border-purple-500/40 text-purple-300',
  TEST:           'bg-orange-500/20 border-orange-500/40 text-orange-300',
  REST:           'bg-gray-500/20 border-gray-500/40 text-gray-400',
  CURRENT_AFFAIRS:'bg-teal-500/20 border-teal-500/40 text-teal-300',
  FLASH_CHALLENGE:'bg-yellow-500/20 border-yellow-500/40 text-yellow-300',
}

export default function StudyPlanPage() {
  const [plan, setPlan]         = useState<any>(null)
  const [generating, setGen]    = useState(false)
  const [weekOffset, setWeek]   = useState(0)

  useEffect(() => { apiClient.get('/ai/study-plan').then((d: any) => setPlan(d)) }, [])

  const generate = async () => {
    setGen(true)
    await apiClient.post('/ai/study-plan/generate', {})
    // Poll until plan is ready
    const poll = setInterval(async () => {
      const d: any = await apiClient.get('/ai/study-plan')
      if (d?.entries?.length) { setPlan(d); setGen(false); clearInterval(poll) }
    }, 3000)
  }

  const complete = async (entryId: string) => {
    await apiClient.post('/ai/study-plan/complete', { entryId })
    setPlan((p: any) => ({
      ...p,
      entries: p.entries.map((e: any) => e.id === entryId ? { ...e, isCompleted: true } : e)
    }))
  }

  if (!plan) return (
    <div className="max-w-2xl mx-auto mt-20 text-center p-8">
      <h1 className="text-2xl font-bold mb-4">Your AI Study Plan</h1>
      <p className="text-gray-400 mb-8">Get a personalised day-by-day study schedule tailored to your exam, weak topics, and available time.</p>
      <button onClick={generate} disabled={generating}
        className="bg-orange-500 text-white px-8 py-4 rounded-2xl font-bold disabled:opacity-50">
        {generating ? 'Generating...' : 'Generate My Plan'}
      </button>
    </div>
  )

  // Show weekly view
  const now = new Date()
  const weekStart = new Date(now)
  weekStart.setDate(now.getDate() - now.getDay() + weekOffset * 7)
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart); d.setDate(weekStart.getDate() + i)
    return d
  })

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Study Plan 📅</h1>
        <div className="flex gap-2">
          <button onClick={() => setWeek(w => w - 1)} className="px-3 py-1 bg-gray-800 rounded-lg text-sm">←</button>
          <button onClick={() => setWeek(0)} className="px-3 py-1 bg-gray-800 rounded-lg text-sm">Today</button>
          <button onClick={() => setWeek(w => w + 1)} className="px-3 py-1 bg-gray-800 rounded-lg text-sm">→</button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-2">
        {days.map(day => {
          const dayStr   = day.toISOString().slice(0, 10)
          const isToday  = day.toDateString() === now.toDateString()
          const entries  = (plan.entries ?? []).filter((e: any) => e.date.slice(0, 10) === dayStr)
          return (
            <div key={dayStr} className={`rounded-xl p-2 min-h-32 ${isToday ? 'bg-orange-500/10 ring-1 ring-orange-500' : 'bg-gray-900'}`}>
              <div className={`text-xs font-semibold mb-2 text-center ${isToday ? 'text-orange-400' : 'text-gray-500'}`}>
                {day.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' })}
              </div>
              {entries.map((e: any) => (
                <div key={e.id} onClick={() => !e.isCompleted && complete(e.id)}
                  className={`text-xs p-1.5 mb-1 rounded-lg border cursor-pointer transition-all
                    ${e.isCompleted ? 'opacity-40 line-through' : ''}
                    ${TASK_COLORS[e.taskType] ?? 'bg-gray-700 text-gray-300'}`}>
                  {e.taskTitle.slice(0, 30)}
                </div>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}
```

#### CREATE: `apps/qubra-web/app/user/profile/page.tsx`
```typescript
'use client'
import { useEffect, useState } from 'react'
import { apiClient } from '@/lib/api/client'
import { useAuth } from '@/hooks/auth/useAuth'

export default function ProfilePage() {
  const { user }    = useAuth()
  const [stats, setStats] = useState<any>(null)
  const [achievements, setAch] = useState<any[]>([])

  useEffect(() => {
    Promise.all([
      apiClient.get('/analytics'),
      apiClient.get('/achievements/my'),
    ]).then(([s, a]: any) => { setStats(s); setAch(a.earned ?? []) })
  }, [])

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-20 h-20 rounded-full bg-orange-500 flex items-center justify-center text-3xl font-bold">
          {user?.fullName?.[0] ?? 'Q'}
        </div>
        <div>
          <h1 className="text-2xl font-bold">{user?.fullName}</h1>
          <p className="text-gray-400 text-sm">{user?.district ?? 'Tamil Nadu'} · {user?.category ?? 'OC'}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-orange-400 font-semibold">◆ {user?.qubitBalance ?? 0}</span>
            <span className="text-gray-600">Qubits</span>
          </div>
        </div>
      </div>
      {/* Achievements strip */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {achievements.map((a: any) => (
          <div key={a.id} className="flex-shrink-0 bg-gray-900 rounded-xl p-3 text-center w-20">
            <div className="text-2xl">{a.iconEmoji ?? '🏆'}</div>
            <div className="text-xs text-gray-500 mt-1 leading-tight">{a.title}</div>
          </div>
        ))}
      </div>
      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-900 rounded-2xl p-4">
            <div className="text-2xl font-bold">{stats.totalTests ?? 0}</div>
            <div className="text-xs text-gray-500">Tests Taken</div>
          </div>
          <div className="bg-gray-900 rounded-2xl p-4">
            <div className="text-2xl font-bold">{stats.averageAccuracy ?? 0}%</div>
            <div className="text-xs text-gray-500">Average Accuracy</div>
          </div>
          <div className="bg-gray-900 rounded-2xl p-4">
            <div className="text-2xl font-bold">{stats.currentStreak ?? 0}</div>
            <div className="text-xs text-gray-500">Day Streak 🔥</div>
          </div>
          <div className="bg-gray-900 rounded-2xl p-4">
            <div className="text-2xl font-bold">{stats.totalStudyHours ?? 0}h</div>
            <div className="text-xs text-gray-500">Study Time</div>
          </div>
        </div>
      )}
    </div>
  )
}
```

#### CREATE: `apps/qubra-web/app/user/community/ask/page.tsx`
```typescript
'use client'
import { useState } from 'react'
import { apiClient } from '@/lib/api/client'
import { useRouter } from 'next/navigation'

export default function AskDoubtPage() {
  const router = useRouter()
  const [form, setForm] = useState({ title: '', body: '', topicId: '' })
  const [loading, setLoading] = useState(false)

  const submit = async () => {
    setLoading(true)
    const res: any = await apiClient.post('/community/doubts', form)
    router.push(`/user/community/${res.id}`)
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Ask a Doubt</h1>
      <div className="space-y-4">
        <input value={form.title} onChange={e => setForm(f => ({...f, title: e.target.value}))}
          placeholder="What's your doubt? (short title)"
          className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-orange-500" />
        <textarea value={form.body} onChange={e => setForm(f => ({...f, body: e.target.value}))}
          placeholder="Describe your doubt in detail... (Tamil or English)"
          rows={6}
          className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-orange-500 resize-none" />
        <p className="text-xs text-gray-500">
          💡 Our AI will attempt to answer immediately. If unsure, your doubt goes to the community.
        </p>
        <button onClick={submit} disabled={loading || !form.title || !form.body}
          className="w-full bg-orange-500 text-white py-4 rounded-xl font-bold disabled:opacity-50">
          {loading ? 'Posting & getting AI answer...' : 'Post Doubt'}
        </button>
      </div>
    </div>
  )
}
```

#### CREATE: `apps/qubra-web/app/results/page.tsx` — Vetri Veeran Board
```typescript
'use client'
import { useEffect, useState } from 'react'
import { apiClient } from '@/lib/api/client'

export default function ResultsPage() {
  const [results, setResults] = useState<any[]>([])
  const [filter, setFilter]   = useState({ examId: '', district: '', year: new Date().getFullYear() })

  useEffect(() => {
    apiClient.get(`/results/vetri-veeran?${new URLSearchParams(filter as any)}`)
      .then((d: any) => setResults(d.results ?? []))
  }, [filter])

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-2">🏆 Vetri Veeran</h1>
        <p className="text-gray-400">வெற்றி வீரன் — Qubra students who cleared their exam</p>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {results.map((v: any) => (
          <div key={v.id} className="bg-gray-900 border border-yellow-500/20 rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-full bg-yellow-500 flex items-center justify-center text-xl font-bold text-black">
                {v.user?.fullName?.[0] ?? 'V'}
              </div>
              <div>
                <div className="font-semibold">{v.user?.fullName}</div>
                <div className="text-xs text-gray-500">{v.district} · {v.category}</div>
              </div>
            </div>
            <div className="text-sm font-semibold text-yellow-400 mb-1">{v.examName}</div>
            {v.postName && <div className="text-xs text-gray-400 mb-2">{v.postName}</div>}
            {v.testimonial && <p className="text-xs text-gray-500 italic">"{v.testimonial}"</p>}
            <div className="mt-3 text-xs text-gray-600">{v.year}</div>
          </div>
        ))}
      </div>
      <div className="text-center mt-12">
        <a href="/results/submit"
          className="inline-block bg-yellow-500 text-black px-6 py-3 rounded-xl font-bold">
          Submit Your Result 🎉
        </a>
      </div>
    </div>
  )
}
```

#### CREATE: `apps/qubra-web/app/results/submit/page.tsx`
```typescript
'use client'
import { useState } from 'react'
import { apiClient } from '@/lib/api/client'
import { useRouter } from 'next/navigation'

export default function SubmitResultPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    examId: '', examName: '', year: new Date().getFullYear(),
    district: '', category: '', postName: '', score: '', testimonial: '', allowPublic: true
  })
  const [submitted, setSubmitted] = useState(false)

  const submit = async () => {
    await apiClient.post('/results/submit', form)
    setSubmitted(true)
  }

  if (submitted) return (
    <div className="max-w-lg mx-auto mt-20 text-center p-8">
      <div className="text-6xl mb-4">🎉</div>
      <h1 className="text-2xl font-bold mb-2">Submitted!</h1>
      <p className="text-gray-400">Our team will verify and add you to the Vetri Veeran board within 24 hours.</p>
    </div>
  )

  return (
    <div className="max-w-lg mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Submit Your Exam Result</h1>
      <div className="space-y-4">
        {[
          { key: 'examName', label: 'Exam Name', placeholder: 'e.g. TNPSC Group 4' },
          { key: 'postName', label: 'Post Secured', placeholder: 'e.g. Junior Assistant' },
          { key: 'district', label: 'Your District', placeholder: 'e.g. Tirunelveli' },
          { key: 'score',    label: 'Score (optional)', placeholder: 'e.g. 152.5' },
        ].map(field => (
          <div key={field.key}>
            <label className="text-sm text-gray-400 mb-1 block">{field.label}</label>
            <input value={(form as any)[field.key]}
              onChange={e => setForm(f => ({...f, [field.key]: e.target.value}))}
              placeholder={field.placeholder}
              className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-orange-500" />
          </div>
        ))}
        <div>
          <label className="text-sm text-gray-400 mb-1 block">Your Message to Aspirants</label>
          <textarea value={form.testimonial}
            onChange={e => setForm(f => ({...f, testimonial: e.target.value}))}
            placeholder="Share your story, tips, how Qubra helped..."
            rows={4}
            className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-orange-500 resize-none" />
        </div>
        <button onClick={submit} className="w-full bg-yellow-500 text-black py-4 rounded-xl font-bold">
          Submit Result
        </button>
      </div>
    </div>
  )
}
```

#### CREATE: `apps/qubra-web/app/test/mock/[id]/page.tsx`
```typescript
'use client'
import { useEffect, useState, useCallback } from 'react'
import { apiClient } from '@/lib/api/client'
import { useParams, useRouter } from 'next/navigation'

export default function MockTestPage() {
  const { id }   = useParams<{ id: string }>()
  const router   = useRouter()
  const [session, setSession]     = useState<any>(null)
  const [questions, setQs]        = useState<any[]>([])
  const [answers, setAnswers]     = useState<Record<string, string>>({})
  const [current, setCurrent]     = useState(0)
  const [marked, setMarked]       = useState<Set<string>>(new Set())
  const [timeLeft, setTimeLeft]   = useState(0)
  const [submitting, setSub]      = useState(false)

  useEffect(() => {
    apiClient.post(`/tests/mock/start/${id}`, {}).then((data: any) => {
      setSession(data.session)
      setQs(data.questions)
      setTimeLeft(data.durationSeconds ?? 10800)
    })
  }, [id])

  useEffect(() => {
    if (!timeLeft) return
    const t = setInterval(() => setTimeLeft(s => {
      if (s <= 1) { clearInterval(t); handleSubmit(); return 0 }
      return s - 1
    }), 1000)
    return () => clearInterval(t)
  }, [timeLeft > 0])

  const handleSubmit = useCallback(async () => {
    setSub(true)
    const res: any = await apiClient.post(`/tests/${session?.id}/submit`, { answers })
    router.push(`/test/result/${res.attemptId}`)
  }, [session, answers, router])

  const q = questions[current]
  if (!q) return <div className="flex h-screen items-center justify-center">Loading test...</div>

  const mm = Math.floor(timeLeft / 60), ss = timeLeft % 60
  const answered = Object.keys(answers).length

  return (
    <div className="flex h-screen bg-[#0a0a0f] text-white">
      {/* Question */}
      <div className="flex-1 flex flex-col">
        <div className="flex items-center justify-between px-6 py-3 border-b border-gray-800">
          <span className="text-sm text-gray-400">Q {current + 1} / {questions.length}</span>
          <span className={`font-mono font-bold ${timeLeft < 300 ? 'text-red-400' : 'text-gray-300'}`}>
            {String(mm).padStart(2,'0')}:{String(ss).padStart(2,'0')}
          </span>
          <button onClick={handleSubmit} disabled={submitting}
            className="bg-orange-500 text-white px-4 py-1.5 rounded-lg text-sm font-semibold">
            Submit ({answered}/{questions.length})
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-8">
          <p className="text-lg leading-relaxed mb-8">{q.textEn}</p>
          {q.textTa && <p className="text-base text-gray-400 mb-8">{q.textTa}</p>}
          <div className="space-y-3 max-w-2xl">
            {(['A','B','C','D'] as const).map(opt => (
              <button key={opt} onClick={() => setAnswers(a => ({...a, [q.id]: opt}))}
                className={`w-full text-left p-4 rounded-xl border transition-all
                  ${answers[q.id] === opt
                    ? 'border-orange-500 bg-orange-500/10'
                    : 'border-gray-700 hover:border-gray-500'}`}>
                <span className="font-bold text-gray-400 mr-3">{opt})</span>
                {q[`option${opt}En`]}
              </button>
            ))}
          </div>
        </div>
        <div className="flex justify-between px-8 py-4 border-t border-gray-800">
          <button onClick={() => setCurrent(c => Math.max(0, c - 1))} className="px-4 py-2 bg-gray-800 rounded-lg">← Prev</button>
          <button onClick={() => setMarked(m => { const n = new Set(m); n.has(q.id) ? n.delete(q.id) : n.add(q.id); return n })}
            className={`px-4 py-2 rounded-lg ${marked.has(q.id) ? 'bg-yellow-500/20 text-yellow-400' : 'bg-gray-800'}`}>
            {marked.has(q.id) ? '🔖 Marked' : 'Mark Review'}
          </button>
          <button onClick={() => setCurrent(c => Math.min(questions.length - 1, c + 1))} className="px-4 py-2 bg-gray-800 rounded-lg">Next →</button>
        </div>
      </div>
      {/* Question palette */}
      <div className="w-64 border-l border-gray-800 p-4 overflow-y-auto">
        <div className="text-xs text-gray-500 mb-3">Question Palette</div>
        <div className="flex flex-wrap gap-2">
          {questions.map((_, i) => (
            <button key={i} onClick={() => setCurrent(i)}
              className={`w-9 h-9 rounded-lg text-xs font-semibold
                ${i === current      ? 'ring-2 ring-orange-500' : ''}
                ${marked.has(questions[i]?.id) ? 'bg-yellow-500/20 text-yellow-400' :
                  answers[questions[i]?.id]     ? 'bg-green-500/20 text-green-400' :
                  'bg-gray-800 text-gray-400'}`}>
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
```

#### CREATE: `apps/qubra-web/app/test/battle/[id]/page.tsx`
```typescript
'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { apiClient } from '@/lib/api/client'
import { useAuth } from '@/hooks/auth/useAuth'

export default function BattleRoomPage() {
  const { id }  = useParams<{ id: string }>()
  const router  = useRouter()
  const { user } = useAuth()
  const [battle, setBattle]   = useState<any>(null)
  const [current, setCurrent] = useState(0)
  const [answered, setAnswered] = useState<Set<string>>(new Set())

  // SSE connection
  useEffect(() => {
    const es = new EventSource(
      `${process.env.NEXT_PUBLIC_API_URL}/api/battle/${id}/stream`,
      { withCredentials: true }
    )
    es.onmessage = (e) => {
      if (e.data.startsWith(':')) return
      const event = JSON.parse(e.data)
      if (event.type === 'ANSWER_SUBMITTED') {
        setBattle((b: any) => b ? { ...b, scores: event.scores } : b)
      }
      if (event.type === 'NEXT_QUESTION') setCurrent(event.questionIndex)
      if (event.type === 'BATTLE_ENDED') {
        router.push(`/test/battle?result=${id}`)
      }
    }
    // Load initial state
    apiClient.get(`/battle/${id}/result`).then((d: any) => setBattle(d))
    return () => es.close()
  }, [id])

  const answer = async (questionId: string, selected: string) => {
    if (answered.has(questionId)) return
    setAnswered(a => new Set([...a, questionId]))
    await apiClient.post(`/battle/${id}/answer`, { questionId, selected })
  }

  if (!battle) return <div className="flex h-screen items-center justify-center">Connecting to battle...</div>

  const q = battle.questions?.[current]
  const isChallenger = battle.challengerId === user?.id
  const myScore      = isChallenger ? battle.challengerScore : battle.opponentScore
  const theirScore   = isChallenger ? battle.opponentScore   : battle.challengerScore

  return (
    <div className="flex flex-col h-screen bg-[#0a0a0f]">
      {/* Score bar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
        <div className="text-center">
          <div className="text-2xl font-bold text-orange-400">{myScore}</div>
          <div className="text-xs text-gray-500">You</div>
        </div>
        <div className="text-center">
          <div className="text-sm text-gray-500">Q {current + 1} / {battle.questions?.length}</div>
          <div className="text-xs text-gray-600">Battle Mode ⚔️</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-400">{theirScore}</div>
          <div className="text-xs text-gray-500">Opponent</div>
        </div>
      </div>
      {/* Question */}
      {q && (
        <div className="flex-1 overflow-y-auto p-8 max-w-2xl mx-auto w-full">
          <p className="text-lg font-medium mb-8 leading-relaxed">{q.textEn}</p>
          <div className="space-y-3">
            {(['A','B','C','D'] as const).map(opt => (
              <button key={opt} onClick={() => answer(q.id, opt)}
                disabled={answered.has(q.id)}
                className={`w-full text-left p-4 rounded-xl border transition-all
                  ${answered.has(q.id) ? 'opacity-50 cursor-not-allowed' : 'hover:border-gray-500'}
                  border-gray-700`}>
                <span className="font-bold text-gray-400 mr-3">{opt})</span>
                {q[`option${opt}En`]}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
```

#### CREATE: `apps/qubra-web/app/test/result/[id]/page.tsx`
```typescript
'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { apiClient } from '@/lib/api/client'

export default function TestResultPage() {
  const { id }  = useParams<{ id: string }>()
  const router  = useRouter()
  const [result, setResult] = useState<any>(null)

  useEffect(() => {
    apiClient.get(`/tests/${id}/result`).then((d: any) => setResult(d))
  }, [id])

  if (!result) return <div className="flex h-screen items-center justify-center">Loading results...</div>

  const pct = Math.round((result.correctCount / result.totalQuestions) * 100)

  return (
    <div className="max-w-3xl mx-auto p-6">
      {/* Score card */}
      <div className={`rounded-3xl p-8 mb-8 text-center
        ${pct >= 70 ? 'bg-green-500/10 border border-green-500/20' : 'bg-orange-500/10 border border-orange-500/20'}`}>
        <div className="text-6xl font-bold mb-2">{pct}%</div>
        <div className="text-gray-400 mb-1">{result.correctCount} / {result.totalQuestions} correct</div>
        <div className="text-sm text-gray-500">
          {result.negativeMarks > 0 && `−${result.negativeMarks} negative marks · `}
          Final: {result.score?.toFixed(2)}
        </div>
      </div>
      {/* AI Diagnosis */}
      {result.diagnosis && (
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-6 mb-6">
          <div className="text-xs text-blue-400 font-semibold mb-2 uppercase tracking-wider">AI Analysis</div>
          <p className="text-gray-300 mb-4">{result.diagnosis.diagnosis}</p>
          <div className="flex gap-3 flex-wrap">
            {result.diagnosis.weakTopics?.map((t: string) => (
              <span key={t} className="text-xs bg-red-500/20 text-red-300 px-3 py-1 rounded-full">
                Weak: {t}
              </span>
            ))}
            {result.diagnosis.strongTopic && (
              <span className="text-xs bg-green-500/20 text-green-300 px-3 py-1 rounded-full">
                Strong: {result.diagnosis.strongTopic}
              </span>
            )}
          </div>
          {result.diagnosis.nextAction && (
            <p className="text-sm text-orange-300 mt-4">📚 {result.diagnosis.nextAction}</p>
          )}
        </div>
      )}
      {/* Topic breakdown */}
      {result.topicBreakdown && (
        <div className="bg-gray-900 rounded-2xl p-6 mb-6">
          <h3 className="font-semibold mb-4">Topic Breakdown</h3>
          <div className="space-y-3">
            {result.topicBreakdown.map((t: any) => (
              <div key={t.topic} className="flex items-center gap-3">
                <span className="text-sm text-gray-400 w-32 truncate">{t.topic}</span>
                <div className="flex-1 bg-gray-800 rounded-full h-2">
                  <div className={`h-2 rounded-full ${t.accuracy >= 70 ? 'bg-green-500' : t.accuracy >= 40 ? 'bg-yellow-500' : 'bg-red-500'}`}
                       style={{ width: `${t.accuracy}%` }} />
                </div>
                <span className="text-xs text-gray-500 w-10 text-right">{t.accuracy}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="flex gap-3">
        <button onClick={() => router.push('/user/tests')}
          className="flex-1 bg-gray-800 text-white py-3 rounded-xl font-semibold">
          Take Another Test
        </button>
        <button onClick={() => router.push('/user/progress')}
          className="flex-1 bg-orange-500 text-white py-3 rounded-xl font-semibold">
          View Progress
        </button>
      </div>
    </div>
  )
}
```

#### CREATE: `apps/qubra-web/app/creator/questions/page.tsx`
```typescript
'use client'
import { useEffect, useState } from 'react'
import { apiClient } from '@/lib/api/client'

type Status = 'approved' | 'NEEDS_IMPROVEMENT' | 'SIMILAR_VERIFY' | 'AUTO_REJECTED' | 'REJECTED'

const STATUS_STYLES: Record<string, string> = {
  approved:        'bg-green-500/20 text-green-400',
  NEEDS_IMPROVEMENT: 'bg-yellow-500/20 text-yellow-400',
  SIMILAR_VERIFY:  'bg-blue-500/20 text-blue-400',
  AUTO_REJECTED:   'bg-red-500/20 text-red-400',
  REJECTED:        'bg-red-500/20 text-red-400',
}

export default function CreatorQuestionsPage() {
  const [batches, setBatches]   = useState<any[]>([])
  const [questions, setQs]      = useState<any[]>([])
  const [filter, setFilter]     = useState<Status | 'all'>('all')

  useEffect(() => {
    Promise.all([
      apiClient.get('/creator/batches'),
      apiClient.get('/creator/questions'),
    ]).then(([b, q]: any) => { setBatches(b ?? []); setQs(q ?? []) })
  }, [])

  const filtered = filter === 'all' ? questions : questions.filter((q: any) => q.status === filter)

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-2">Question Bank</h1>
      <p className="text-gray-400 mb-6">{questions.length} total questions</p>
      {/* Upload batches */}
      {batches.filter((b: any) => b.status === 'PROCESSING').length > 0 && (
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 mb-6">
          <div className="text-sm text-blue-400">
            {batches.filter((b: any) => b.status === 'PROCESSING').length} batch(es) processing...
          </div>
        </div>
      )}
      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto">
        {(['all', 'approved', 'NEEDS_IMPROVEMENT', 'SIMILAR_VERIFY', 'REJECTED'] as const).map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap
              ${filter === s ? 'bg-orange-500 text-white' : 'bg-gray-800 text-gray-400'}`}>
            {s === 'all' ? 'All' : s.replace('_', ' ')}
            {' '}({s === 'all' ? questions.length : questions.filter((q: any) => q.status === s).length})
          </button>
        ))}
      </div>
      {/* Questions list */}
      <div className="space-y-3">
        {filtered.map((q: any) => (
          <div key={q.id} className="bg-gray-900 rounded-xl p-4">
            <div className="flex items-start justify-between gap-4">
              <p className="text-sm flex-1">{q.textEn}</p>
              <span className={`text-xs px-2 py-1 rounded-full flex-shrink-0 ${STATUS_STYLES[q.status] ?? 'bg-gray-700 text-gray-400'}`}>
                {q.status}
              </span>
            </div>
            {q.aiQualityNotes && (
              <p className="text-xs text-yellow-400 mt-2">💡 {q.aiQualityNotes}</p>
            )}
            {q.status === 'SIMILAR_VERIFY' && (
              <a href={`/creator/questions/review?batchId=${q.uploadBatchId}`}
                className="text-xs text-blue-400 mt-2 inline-block">Review similarity →</a>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
```

#### CREATE: `apps/qubra-web/app/creator/questions/review/page.tsx`
```typescript
'use client'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { apiClient } from '@/lib/api/client'

export default function QuestionReviewPage() {
  const params  = useSearchParams()
  const batchId = params.get('batchId')
  const [batch, setBatch]   = useState<any>(null)
  const [pending, setPending] = useState<any[]>([])

  useEffect(() => {
    if (!batchId) return
    apiClient.get(`/creator/batches/${batchId}`).then((data: any) => {
      setBatch(data)
      const log: any[] = data.processingLog ?? []
      setPending(log.filter((l: any) => l.status === 'SIMILAR_VERIFY'))
    })
  }, [batchId])

  const override = async (questionText: string) => {
    await apiClient.post(`/creator/questions/${questionText}/override`, {
      justification: 'Creator confirmed unique'
    })
    setPending(p => p.filter((q: any) => q.question !== questionText))
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-2">Review Flagged Questions</h1>
      <p className="text-gray-400 mb-6">These questions are similar to existing ones. Review and decide.</p>
      {pending.length === 0 && (
        <div className="text-center py-12 text-gray-500">No questions pending review</div>
      )}
      <div className="space-y-6">
        {pending.map((item: any, i: number) => (
          <div key={i} className="bg-gray-900 rounded-2xl p-6 border border-yellow-500/20">
            <div className="text-xs text-yellow-400 mb-2 font-semibold">SIMILAR TO EXISTING QUESTION</div>
            <p className="text-sm mb-4">{item.question}</p>
            {item.matchId && (
              <div className="bg-gray-800 rounded-xl p-4 mb-4">
                <div className="text-xs text-gray-500 mb-1">Existing question (similarity match):</div>
                <p className="text-sm text-gray-400">{item.matchId}</p>
              </div>
            )}
            <div className="flex gap-3">
              <button onClick={() => override(item.question)}
                className="flex-1 bg-green-500/20 text-green-400 border border-green-500/30 py-2 rounded-xl text-sm font-semibold">
                ✓ Unique — Approve
              </button>
              <button className="flex-1 bg-red-500/20 text-red-400 border border-red-500/30 py-2 rounded-xl text-sm font-semibold">
                ✗ Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
```

#### CREATE: `apps/qubra-web/app/creator/analytics/page.tsx`
```typescript
'use client'
import { useEffect, useState } from 'react'
import { apiClient } from '@/lib/api/client'

export default function CreatorAnalyticsPage() {
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    Promise.all([
      apiClient.get('/creator/earnings'),
      apiClient.get('/creator/batches'),
    ]).then(([earnings, batches]: any) => setData({ earnings, batches }))
  }, [])

  if (!data) return <div className="p-6 text-gray-400">Loading...</div>

  const { earnings, batches } = data

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Creator Analytics</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-gray-900 rounded-2xl p-4 text-center">
          <div className="text-2xl font-bold text-green-400">₹{((earnings?.totalPaid ?? 0) / 100).toFixed(0)}</div>
          <div className="text-xs text-gray-500">Total Earned</div>
        </div>
        <div className="bg-gray-900 rounded-2xl p-4 text-center">
          <div className="text-2xl font-bold text-orange-400">₹{((earnings?.pendingAmount ?? 0) / 100).toFixed(0)}</div>
          <div className="text-xs text-gray-500">Pending</div>
        </div>
        <div className="bg-gray-900 rounded-2xl p-4 text-center">
          <div className="text-2xl font-bold">{batches?.length ?? 0}</div>
          <div className="text-xs text-gray-500">Upload Batches</div>
        </div>
        <div className="bg-gray-900 rounded-2xl p-4 text-center">
          <div className="text-2xl font-bold">
            {batches?.reduce((s: number, b: any) => s + (b.totalApproved ?? 0), 0) ?? 0}
          </div>
          <div className="text-xs text-gray-500">Questions Approved</div>
        </div>
      </div>
      {/* Withdrawal CTA */}
      <div className="bg-orange-500/10 border border-orange-500/20 rounded-2xl p-5 mb-6 flex items-center justify-between">
        <div>
          <div className="font-semibold">Available for withdrawal</div>
          <div className="text-2xl font-bold text-orange-400">₹{((earnings?.pendingAmount ?? 0) / 100).toFixed(0)}</div>
          <div className="text-xs text-gray-500">Minimum withdrawal: ₹500</div>
        </div>
        <button onClick={() => apiClient.post('/creator/withdrawals', {})}
          disabled={(earnings?.pendingAmount ?? 0) < 50000}
          className="bg-orange-500 text-white px-6 py-3 rounded-xl font-semibold disabled:opacity-40">
          Request Withdrawal
        </button>
      </div>
    </div>
  )
}
```

---

## PART 4 — MISSING BACKEND ROUTES (CREATE THESE)

### 4.1 `apps/qubra-api/app/api/battle/matchmake/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/src/common/auth'
import { prisma }   from '@qubra/db'

export async function POST(req: NextRequest) {
  return withAuth(req, async (user) => {
    // Find an opponent with same exam + similar readiness
    const myTopicStats = await prisma.userTopicStat.findMany({
      where: { userId: user.id },
      select: { accuracy: true }
    })
    const myAccuracy = myTopicStats.length
      ? myTopicStats.reduce((s, t) => s + t.accuracy, 0) / myTopicStats.length
      : 50

    // Find a pending battle (someone waiting for opponent)
    const pending = await prisma.battleSession.findFirst({
      where: {
        status:     'PENDING',
        opponentId: null as any,
        NOT: { challengerId: user.id }
      }
    })

    if (pending) {
      // Join existing battle
      const session = await prisma.battleSession.update({
        where: { id: pending.id },
        data:  { opponentId: user.id, status: 'ACTIVE', startedAt: new Date() }
      })
      return NextResponse.json({ sessionId: session.id, matched: true })
    }

    // Create new battle waiting for opponent
    // Pull 15 random questions for the exam
    const questions = await prisma.question.findMany({
      where:   { status: 'approved' },
      take:    15,
      orderBy: { usageCount: 'asc' }
    })

    const session = await prisma.battleSession.create({
      data: {
        challengerId: user.id,
        opponentId:   user.id, // temporary, will be overwritten
        examId:       user.targetExamId ?? '',
        questions:    questions.map(q => q.id),
        status:       'PENDING'
      }
    })

    return NextResponse.json({ sessionId: session.id, matched: false, waiting: true })
  })
}
```

### 4.2 `apps/qubra-api/app/api/district/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/src/common/auth'
import { prisma }   from '@qubra/db'

// GET /api/district?type=leaderboard|cutoffs|predictor|benchmarks
export async function GET(req: NextRequest) {
  return withAuth(req, async (user) => {
    const type = req.nextUrl.searchParams.get('type') ?? 'cutoffs'

    if (type === 'cutoffs') {
      const cutoffs = await prisma.districtCutoff.findMany({
        where:   { district: user.district ?? '', category: user.category ?? 'OC' },
        orderBy: { year: 'desc' },
        take:    10
      })
      return NextResponse.json({ cutoffs })
    }

    if (type === 'leaderboard') {
      const period = req.nextUrl.searchParams.get('period') ?? 'weekly'
      // Pull from Redis leaderboard filtered by user's district
      // Falls back to DB if Redis unavailable
      const topUsers = await prisma.leaderboardProfile.findMany({
        where:   { district: user.district ?? '' },
        orderBy: { weeklyScore: 'desc' },
        take:    100,
        include: { user: { select: { fullName: true, avatarUrl: true } } }
      })
      return NextResponse.json({ entries: topUsers })
    }

    if (type === 'predictor') {
      // Check Pro subscription
      if (!user.isProSubscriber) {
        return NextResponse.json({ error: 'PRO_REQUIRED' }, { status: 403 })
      }
      const [topicStats, recentMocks, cutoffs] = await Promise.all([
        prisma.userTopicStat.findMany({ where: { userId: user.id } }),
        prisma.testAttempt.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 8 }),
        prisma.districtCutoff.findMany({
          where: { district: user.district ?? '', category: user.category ?? 'OC' },
          orderBy: { year: 'desc' }, take: 5
        })
      ])
      // Simple probability calculation
      const avgAccuracy = topicStats.length ? topicStats.reduce((s, t) => s + t.accuracy, 0) / topicStats.length : 0
      const avgCutoff   = cutoffs.length ? cutoffs.reduce((s, c) => s + (c.cutoffScore / c.totalMarks * 100), 0) / cutoffs.length : 70
      const probability = Math.min(100, Math.max(0, Math.round(((avgAccuracy - avgCutoff) / 30 + 0.5) * 100)))
      return NextResponse.json({ probability, avgCutoff, currentAccuracy: avgAccuracy, cutoffs })
    }

    return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
  })
}
```

### 4.3 `apps/qubra-api/app/api/results/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { prisma }   from '@qubra/db'
import { withAuth } from '@/src/common/auth'

// GET /api/results/vetri-veeran (public)
export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const results = await prisma.vetriVeeran.findMany({
    where: {
      isVerified:  true,
      allowPublic: true,
      ...(searchParams.get('examId')   && { examId:   searchParams.get('examId')! }),
      ...(searchParams.get('district') && { district: searchParams.get('district')! }),
      ...(searchParams.get('year')     && { year:     parseInt(searchParams.get('year')!) }),
    },
    include: { user: { select: { fullName: true, avatarUrl: true } } },
    orderBy: { verifiedAt: 'desc' },
    take:    50
  })
  return NextResponse.json({ results })
}

// POST /api/results (submit result)
export async function POST(req: NextRequest) {
  return withAuth(req, async (user) => {
    const body = await req.json()
    const existing = await prisma.vetriVeeran.findFirst({ where: { userId: user.id } })
    if (existing) return NextResponse.json({ error: 'Already submitted' }, { status: 409 })

    const result = await prisma.vetriVeeran.create({
      data: {
        userId:      user.id,
        examId:      body.examId ?? '',
        examName:    body.examName,
        year:        body.year ?? new Date().getFullYear(),
        district:    body.district ?? user.district ?? '',
        category:    body.category ?? user.category ?? 'OC',
        postName:    body.postName,
        score:       body.score ? parseFloat(body.score) : null,
        testimonial: body.testimonial,
        allowPublic: body.allowPublic !== false,
        isVerified:  false
      }
    })
    return NextResponse.json({ id: result.id, message: 'Submitted for verification' })
  })
}
```

### 4.4 `apps/qubra-api/app/api/achievements/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/src/common/auth'
import { prisma }   from '@qubra/db'

export async function GET(req: NextRequest) {
  return withAuth(req, async (user) => {
    const [allAchievements, earnedRecords] = await Promise.all([
      prisma.achievement.findMany({ where: { isSecret: false }, orderBy: { qubitReward: 'desc' } }),
      prisma.userAchievement.findMany({
        where:   { userId: user.id },
        include: { achievement: true }
      })
    ])
    const earnedIds = new Set(earnedRecords.map(r => r.achievementId))
    return NextResponse.json({
      earned: earnedRecords.map(r => ({ ...r.achievement, shareCardUrl: r.shareCardUrl, earnedAt: r.earnedAt })),
      locked: allAchievements.filter(a => !earnedIds.has(a.id))
    })
  })
}
```

### 4.5 `apps/qubra-api/app/api/achievements/share/[id]/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/src/common/auth'
import { prisma }   from '@qubra/db'

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  return withAuth(req, async (user) => {
    const ua = await prisma.userAchievement.findFirst({
      where:   { userId: user.id, achievementId: params.id },
      include: { achievement: true }
    })
    if (!ua) return NextResponse.json({ error: 'Not earned' }, { status: 404 })
    // Return the existing share card URL if generated, else placeholder
    const shareCardUrl = ua.shareCardUrl ?? `https://qubra.in/share/achievement/${params.id}?user=${user.id}`
    return NextResponse.json({ shareCardUrl })
  })
}
```

### 4.6 `apps/qubra-api/app/api/results/verify/[id]/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { withRole } from '@/src/common/auth'
import { prisma }   from '@qubra/db'

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  return withRole(req, 'admin', async () => {
    const result = await prisma.vetriVeeran.update({
      where: { id: params.id },
      data:  { isVerified: true, verifiedAt: new Date() }
    })
    // Award VetriVeeran achievement to student
    const achievement = await prisma.achievement.findFirst({ where: { key: 'VETRI_VEERAN' } })
    if (achievement) {
      await prisma.userAchievement.upsert({
        where:  { userId_achievementId: { userId: result.userId, achievementId: achievement.id } },
        create: { userId: result.userId, achievementId: achievement.id },
        update: {}
      })
    }
    return NextResponse.json({ success: true })
  })
}
```

---

## PART 5 — MISSING DB MODELS (ADD TO `packages/db/prisma/schema.prisma`)

Check if these exist in your schema. If not, add them all at once and run one migration.

```prisma
// ── Check existing schema first. Add ONLY missing models. ──────────────────

// Add to User model if missing:
// qubitBalance       Int       @default(0)
// district           String?
// category           String?
// examDate           DateTime?
// isProSubscriber    Boolean   @default(false)
// proExpiresAt       DateTime?
// hasTakenDiagnostic Boolean   @default(false)

model QubitLedger {
  id             String      @id @default(cuid())
  userId         String
  user           User        @relation(fields: [userId], references: [id])
  amount         Int
  balance        Int
  type           String      // EARN | SPEND | CONVERT
  reason         String
  refId          String?
  idempotencyKey String?     @unique
  createdAt      DateTime    @default(now())
  @@index([userId, createdAt])
}

model FlashChallenge {
  id            String                 @id @default(cuid())
  date          DateTime               @unique
  questions     Json
  opensAt       DateTime
  closesAt      DateTime
  totalAttempts Int                    @default(0)
  attempts      FlashChallengeAttempt[]
  createdAt     DateTime               @default(now())
  @@index([date])
}

model FlashChallengeAttempt {
  id             String         @id @default(cuid())
  flashId        String
  flash          FlashChallenge @relation(fields: [flashId], references: [id])
  userId         String
  user           User           @relation(fields: [userId], references: [id])
  answers        Json
  score          Int
  totalQuestions Int
  timeTakenMs    Int
  qubitEarned    Int            @default(0)
  isPerfect      Boolean        @default(false)
  submittedAt    DateTime       @default(now())
  @@unique([flashId, userId])
}

model MockTestProduct {
  id              String           @id @default(cuid())
  title           String
  titleTa         String?
  examId          String
  type            String           // DIAGNOSTIC | STANDARD | FULL | PREMIUM
  questionCount   Int
  durationMinutes Int
  pricePaise      Int
  priceQubits     Int
  isFree          Boolean          @default(false)
  isDiagnostic    Boolean          @default(false)
  isActive        Boolean          @default(true)
  accesses        MockTestAccess[]
  createdAt       DateTime         @default(now())
}

model MockTestAccess {
  id            String          @id @default(cuid())
  userId        String
  user          User            @relation(fields: [userId], references: [id])
  productId     String
  product       MockTestProduct @relation(fields: [productId], references: [id])
  paymentMethod String          // QUBITS | INR | FREE
  amountPaid    Int
  usedAt        DateTime?
  createdAt     DateTime        @default(now())
  @@unique([userId, productId])
}

model QuestionUploadBatch {
  id              String   @id @default(cuid())
  creatorId       String
  creator         User     @relation(fields: [creatorId], references: [id])
  sourceType      String   // EXCEL_UPLOAD | OCR_UPLOAD
  originalFileUrl String?
  status          String   @default("PROCESSING")
  totalExtracted  Int      @default(0)
  totalApproved   Int      @default(0)
  totalDuplicates Int      @default(0)
  totalRejected   Int      @default(0)
  processingLog   Json?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}

model QuestionEmbedding {
  id         String   @id @default(cuid())
  questionId String   @unique
  textHash   String   @unique
  createdAt  DateTime @default(now())
  // embedding vector(768) added via raw SQL migration
}

model AIUsageLog {
  id           String   @id @default(cuid())
  provider     String
  model        String
  purpose      String
  userId       String?
  inputTokens  Int
  outputTokens Int
  latencyMs    Int
  success      Boolean
  errorCode    String?
  createdAt    DateTime @default(now())
  @@index([provider, createdAt])
}

model TNPSCAlert {
  id          String   @id @default(cuid())
  sourceUrl   String   @unique
  title       String
  titleTa     String?
  summary     String
  summaryTa   String?
  alertType   String
  examIds     String[]
  notifiedAt  DateTime?
  publishedAt DateTime
  createdAt   DateTime @default(now())
}

model DistrictCutoff {
  id          String   @id @default(cuid())
  examId      String
  district    String
  category    String
  year        Int
  cutoffScore Float
  totalMarks  Int
  postCount   Int?
  @@unique([examId, district, category, year])
  @@index([examId, district, category])
}

model VetriVeeran {
  id          String    @id @default(cuid())
  userId      String    @unique
  user        User      @relation(fields: [userId], references: [id])
  examId      String
  examName    String
  year        Int
  district    String
  category    String
  postName    String?
  score       Float?
  testimonial String?
  isVerified  Boolean   @default(false)
  allowPublic Boolean   @default(true)
  verifiedAt  DateTime?
  createdAt   DateTime  @default(now())
}

model Achievement {
  id          String            @id @default(cuid())
  key         String            @unique
  title       String
  titleTa     String?
  description String
  iconEmoji   String?
  qubitReward Int               @default(0)
  isSecret    Boolean           @default(false)
  users       UserAchievement[]
}

model UserAchievement {
  id            String      @id @default(cuid())
  userId        String
  user          User        @relation(fields: [userId], references: [id])
  achievementId String
  achievement   Achievement @relation(fields: [achievementId], references: [id])
  shareCardUrl  String?
  earnedAt      DateTime    @default(now())
  @@unique([userId, achievementId])
}

model StudyPlan {
  id            String           @id @default(cuid())
  userId        String           @unique
  user          User             @relation(fields: [userId], references: [id])
  examId        String
  examDate      DateTime
  dailyGoalMins Int              @default(60)
  entries       StudyPlanEntry[]
  generatedAt   DateTime         @default(now())
  lastUpdated   DateTime         @updatedAt
}

model StudyPlanEntry {
  id           String    @id @default(cuid())
  planId       String
  plan         StudyPlan @relation(fields: [planId], references: [id])
  date         DateTime
  topicId      String?
  taskType     String
  taskTitle    String
  durationMins Int
  isCompleted  Boolean   @default(false)
  rescheduled  Boolean   @default(false)
  @@index([planId, date])
}

model ParentLink {
  id        String   @id @default(cuid())
  studentId String
  student   User     @relation("StudentParent", fields: [studentId], references: [id])
  phone     String
  name      String?
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())
  @@unique([studentId, phone])
}
```

**After adding — run migration:**
```bash
cd packages/db

# 1. Generate migration without applying
npx prisma migrate dev --name "add_qubra_v2" --create-only

# 2. Open the generated migration SQL and add at the end:
# ALTER TABLE "QuestionEmbedding" ADD COLUMN IF NOT EXISTS embedding vector(768);
# CREATE INDEX IF NOT EXISTS qe_ivfflat_idx ON "QuestionEmbedding" USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

# 3. Apply
npx prisma migrate dev

# 4. Regenerate client
npx prisma generate
```

---

## PART 6 — MISSING WORKERS (ADD TO `packages/workers/`)

### `packages/workers/achievements.worker.ts`
```typescript
import { Worker }        from 'bullmq'
import { prisma }        from '@qubra/db'
import { connection }    from './queues'
import { transactQubits } from './qubit.worker'

const ACHIEVEMENT_RULES: Record<string, (data: any, userId: string) => Promise<boolean>> = {
  FIRST_FLASH:     async (_, userId) => {
    const count = await prisma.flashChallengeAttempt.count({ where: { userId } })
    return count === 1
  },
  PERFECT_FLASH:   async (data) => data.isPerfect === true,
  STREAK_7:        async (data) => data.currentStreak >= 7,
  STREAK_30:       async (data) => data.currentStreak >= 30,
  DISTRICT_TOP_10: async (data) => data.districtRank <= 10,
  FIRST_TEST:      async (_, userId) => {
    const count = await prisma.testAttempt.count({ where: { userId } })
    return count === 1
  },
  CENTURY_SCORE:   async (data) => data.score >= 100,
  VETRI_VEERAN:    async (data) => data.event === 'RESULT_VERIFIED',
}

export const achievementsWorker = new Worker('qubra_achievements', async (job) => {
  const { userId, event, data } = job.data

  const allAchievements = await prisma.achievement.findMany()
  const earned          = await prisma.userAchievement.findMany({ where: { userId } })
  const earnedKeys      = new Set(earned.map(e => e.achievementId))

  for (const achievement of allAchievements) {
    if (earnedKeys.has(achievement.id)) continue
    const rule = ACHIEVEMENT_RULES[achievement.key]
    if (!rule) continue

    const qualifies = await rule({ ...data, event }, userId)
    if (!qualifies) continue

    await prisma.userAchievement.create({
      data: { userId, achievementId: achievement.id }
    })

    if (achievement.qubitReward > 0) {
      await transactQubits(userId, achievement.qubitReward, 'ADMIN_CREDIT',
        achievement.id, `achievement-${achievement.id}-${userId}`)
    }
  }
}, { connection, concurrency: 10 })
```

### `packages/workers/study-plan.worker.ts`
```typescript
import { Worker }      from 'bullmq'
import { prisma }      from '@qubra/db'
import { aiRouter, prompts } from '@qubra/ai'
import { connection }  from './queues'

export const studyPlanWorker = new Worker('qubra_study_plan', async (job) => {
  if (job.name === 'generate_plan') {
    const { userId } = job.data
    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user?.examDate) return

    const topicStats = await prisma.userTopicStat.findMany({ where: { userId } })
    const profile = {
      examDate:        user.examDate.toISOString().slice(0, 10),
      dailyStudyMins:  user.dailyStudyMins ?? 60,
      weakTopics:      topicStats.filter(t => t.accuracy < 50).map(t => t.topicId),
      strongTopics:    topicStats.filter(t => t.accuracy >= 70).map(t => t.topicId),
      preferredLang:   user.preferredLang ?? 'ta',
    }

    const raw     = await aiRouter.completeHeavy(prompts.studyPlan(profile), 'study_plan_generation')
    const entries = JSON.parse(raw.replace(/```json|```/g, '').trim())

    // Upsert study plan
    const plan = await prisma.studyPlan.upsert({
      where:  { userId },
      create: { userId, examId: user.targetExamId ?? '', examDate: user.examDate, entries: { create: entries } },
      update: { lastUpdated: new Date() }
    })

    // Replace old entries
    await prisma.studyPlanEntry.deleteMany({ where: { planId: plan.id, isCompleted: false } })
    await prisma.studyPlanEntry.createMany({
      data: entries.map((e: any) => ({ ...e, planId: plan.id, date: new Date(e.date) }))
    })
  }

  if (job.name === 'reschedule_plans') {
    // Every Sunday: find incomplete entries from past week, reschedule to next week
    const past  = new Date(); past.setDate(past.getDate() - 7)
    const missed = await prisma.studyPlanEntry.findMany({
      where: { date: { lt: new Date() }, isCompleted: false, rescheduled: false, taskType: { not: 'REST' } },
      take: 50
    })
    for (const entry of missed) {
      const newDate = new Date(entry.date)
      newDate.setDate(newDate.getDate() + 7)
      await prisma.studyPlanEntry.update({
        where: { id: entry.id },
        data:  { date: newDate, rescheduled: true }
      })
    }
  }
}, { connection, concurrency: 3 })
```

### `packages/workers/share-card.worker.ts`
```typescript
import { Worker }    from 'bullmq'
import { prisma }    from '@qubra/db'
import { connection } from './queues'
// Uses sharp for image generation
// pnpm add sharp

export const shareCardWorker = new Worker('qubra_share_card', async (job) => {
  const { userId, achievementId, type } = job.data

  // For now, generate a URL to the web share card page
  // Full implementation: use sharp/canvas to render image and upload to Cloudinary
  const shareUrl = `${process.env.NEXT_PUBLIC_APP_URL}/share/${type}/${achievementId}?user=${userId}`

  if (achievementId) {
    await prisma.userAchievement.updateMany({
      where: { userId, achievementId },
      data:  { shareCardUrl: shareUrl }
    })
  }

  return { shareCardUrl: shareUrl }
}, { connection, concurrency: 5 })
```

### `packages/workers/parent-digest.worker.ts`
```typescript
import { Worker }    from 'bullmq'
import { prisma }    from '@qubra/db'
import { connection } from './queues'

export const parentDigestWorker = new Worker('qubra_parent_digest', async (job) => {
  const parents = await prisma.parentLink.findMany({
    where:   { isActive: true },
    include: { student: { include: { userStreak: true } } }
  })

  for (const link of parents) {
    const student = link.student
    const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7)

    const [tests, flashAttempts] = await Promise.all([
      prisma.testAttempt.count({ where: { userId: student.id, createdAt: { gte: weekAgo } } }),
      prisma.flashChallengeAttempt.count({ where: { userId: student.id, submittedAt: { gte: weekAgo } } })
    ])

    const message = `Qubra Weekly Report for ${student.fullName}:
📚 Study Streak: ${student.userStreak?.currentStreak ?? 0} days
📝 Tests taken this week: ${tests}
⚡ Flash challenges: ${flashAttempts}/7 days
◆ Qubits balance: ${student.qubitBalance}

Keep encouraging them! — Team Qubra`

    // Send via Twilio WhatsApp
    // await sendWhatsApp(link.phone, message)
    console.log(`Parent digest for ${link.phone}:`, message)
  }
}, { connection, concurrency: 3 })
```

### Register all new workers in `packages/workers/index.ts`
```typescript
// ADD these imports and exports to existing index.ts
export { achievementsWorker } from './achievements.worker'
export { studyPlanWorker }    from './study-plan.worker'
export { shareCardWorker }    from './share-card.worker'
export { parentDigestWorker } from './parent-digest.worker'

// ADD to queues.ts exports:
// achievements: q('qubra_achievements'),
// studyPlan:    q('qubra_study_plan'),
// shareCard:    q('qubra_share_card'),
// parentDigest: q('qubra_parent_digest'),
```

### Register new queues in `packages/workers/queues.ts`
```typescript
// ADD to existing queues object:
achievements: new Queue('qubra_achievements', { connection }),
studyPlan:    new Queue('qubra_study_plan',   { connection }),
shareCard:    new Queue('qubra_share_card',   { connection }),
parentDigest: new Queue('qubra_parent_digest',{ connection }),
```

### Add new cron jobs to `packages/workers/crons.ts`
```typescript
// ADD to existing jobs array in registerCrons():
{ q: queues.studyPlan,    name: 'reschedule_plans',   cron: '30 14 * * 0' }, // Sun 8PM IST
{ q: queues.parentDigest, name: 'send_parent_digest',  cron: '30 3 * * 0'  }, // Sun 9AM IST
{ q: queues.achievements, name: 'check_achievements',  cron: '0 0 * * *'   }, // Daily midnight
```

---

## PART 7 — ENVIRONMENT VARIABLES

Full `.env` — place at monorepo root (`/qubra/.env`):

```env
# ── DATABASE ─────────────────────────────────────────────────────────────
DATABASE_URL="postgresql://qubra_user:password@localhost:5432/qubra"
REDIS_URL="redis://localhost:6379"
RABBITMQ_URL="amqp://guest:guest@localhost:5672"

# ── AUTH ─────────────────────────────────────────────────────────────────
JWT_SECRET="minimum-64-chars-random-string"
JWT_EXPIRES_IN="7d"
NEXTAUTH_SECRET="another-64-char-random-string"
NEXTAUTH_URL="https://qubra.in"
API_BASE_URL="https://api.qubra.in"
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# ── PAYMENTS ─────────────────────────────────────────────────────────────
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
RAZORPAY_X_KEY_ID=
RAZORPAY_X_KEY_SECRET=
NEXT_PUBLIC_RAZORPAY_KEY=

# ── CLOUDINARY ───────────────────────────────────────────────────────────
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLOUDINARY_SIGNED_URL_EXPIRY=900

# ── AI — PRIMARY (free) ──────────────────────────────────────────────────
GEMINI_API_KEY=

# ── AI — FALLBACK (free) ─────────────────────────────────────────────────
OPENROUTER_API_KEY=

# ── AI — PREMIUM FALLBACK ────────────────────────────────────────────────
ANTHROPIC_API_KEY=

# ── OCR ──────────────────────────────────────────────────────────────────
GOOGLE_CLOUD_VISION_KEY=

# ── NOTIFICATIONS ────────────────────────────────────────────────────────
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_FROM=
TWILIO_WHATSAPP_FROM="whatsapp:+14155238886"
FCM_SERVER_KEY=
APNS_KEY_ID=
APNS_TEAM_ID=
APNS_P8_KEY=

# ── EMAIL ────────────────────────────────────────────────────────────────
AWS_SES_REGION="ap-south-1"
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
EMAIL_FROM="noreply@qubra.in"

# ── QUBIT ECONOMY ────────────────────────────────────────────────────────
QUBIT_TO_PAISE_RATE=10
QUBIT_DAILY_LOGIN=5
QUBIT_FLASH_COMPLETE=10
QUBIT_FLASH_PERFECT=25
QUBIT_STREAK_7D=50
QUBIT_TEST_COMPLETE=25
QUBIT_BATTLE_WIN=25
QUBIT_COMMUNITY_ANSWER=30
QUBIT_SHIELD_COST=30
QUBIT_DOUBT_SESSION_COST=20
FREE_DOUBT_SESSIONS_PER_DAY=5

# ── PLATFORM ─────────────────────────────────────────────────────────────
CREATOR_REVENUE_SHARE=70
CREATOR_MIN_WITHDRAWAL_PAISE=50000
QUESTION_SIM_REJECT=0.95
QUESTION_SIM_REVIEW=0.75
AI_QUALITY_AUTO_APPROVE=80
AI_QUALITY_RETURN=60

# ── NEXT.JS PUBLIC ───────────────────────────────────────────────────────
NEXT_PUBLIC_APP_NAME="Qubra"
NEXT_PUBLIC_APP_URL="https://qubra.in"
NEXT_PUBLIC_API_URL="https://api.qubra.in"
NEXT_PUBLIC_IS_MOBILE="false"

# ── FEATURE FLAGS ────────────────────────────────────────────────────────
ENABLE_BATTLE_MODE="true"
ENABLE_LIVE_SESSIONS="false"
ENABLE_PARENT_DASHBOARD="false"
ENABLE_VOICE_MODE="false"

# ── SENTRY (existing) ────────────────────────────────────────────────────
SENTRY_DSN=
NEXT_PUBLIC_SENTRY_DSN=
```

---

## PART 8 — SEED DATA (Run Once)

Add to `packages/db/seed.ts`:

```typescript
import { prisma } from './src/index'

async function seed() {

  // ── Tamil Nadu 38 Districts ─────────────────────────────────────────────
  const TN_DISTRICTS = [
    'Chennai','Coimbatore','Madurai','Tiruchirappalli','Salem','Tirunelveli',
    'Tiruppur','Ranipet','Vellore','Erode','Thoothukkudi','Dindigul','Thanjavur',
    'Kancheepuram','Sivaganga','Virudhunagar','Nagapattinam','Cuddalore','Dharmapuri',
    'Krishnagiri','Namakkal','Perambalur','Ariyalur','Karur','Tiruvannamalai',
    'Villupuram','Kallakurichi','Chengalpattu','Tenkasi','Tirupathur',
    'Ramanathapuram','Pudukkottai','Nilgiris','Mayiladuthurai','Tiruvarur',
    'Kanyakumari','Theni','Virudhunagar'
  ]

  // ── Mock Test Products ──────────────────────────────────────────────────
  const exams = await prisma.exam.findMany({ take: 5 })
  for (const exam of exams) {
    await prisma.mockTestProduct.upsert({
      where:  { id: `diag-${exam.id}` },
      create: {
        id: `diag-${exam.id}`, title: `${exam.name} Diagnostic Test`,
        examId: exam.id, type: 'DIAGNOSTIC', questionCount: 50,
        durationMinutes: 60, pricePaise: 0, priceQubits: 0,
        isFree: true, isDiagnostic: true
      },
      update: {}
    })
    await prisma.mockTestProduct.upsert({
      where:  { id: `std-${exam.id}` },
      create: {
        id: `std-${exam.id}`, title: `${exam.name} Full Mock Test`,
        examId: exam.id, type: 'FULL', questionCount: 200,
        durationMinutes: 180, pricePaise: 1500, priceQubits: 150,
        isFree: false, isDiagnostic: false
      },
      update: {}
    })
  }

  // ── Achievements ────────────────────────────────────────────────────────
  const achievements = [
    { key: 'FIRST_FLASH',    title: 'Flash Starter',       titleTa: 'முதல் ஃப்ளாஷ்',    description: 'Completed your first Flash Challenge',    iconEmoji: '⚡', qubitReward: 20  },
    { key: 'PERFECT_FLASH',  title: 'Perfect Flash',        titleTa: 'சரியான பதில்',      description: 'Scored 10/10 in a Flash Challenge',       iconEmoji: '🎯', qubitReward: 50  },
    { key: 'STREAK_7',       title: '7-Day Warrior',        titleTa: '7 நாள் வீரன்',      description: 'Maintained a 7-day study streak',         iconEmoji: '🔥', qubitReward: 50  },
    { key: 'STREAK_30',      title: 'Monthly Champion',     titleTa: 'மாத சாம்பியன்',     description: 'Maintained a 30-day study streak',        iconEmoji: '👑', qubitReward: 200 },
    { key: 'FIRST_TEST',     title: 'Test Taker',           titleTa: 'தேர்வாளர்',         description: 'Completed your first mock test',          iconEmoji: '📝', qubitReward: 25  },
    { key: 'CENTURY_SCORE',  title: 'Century',              titleTa: 'நூற்றோர்',           description: 'Scored 100+ marks in a mock test',        iconEmoji: '💯', qubitReward: 75  },
    { key: 'DISTRICT_TOP_10','title': 'District Star',      titleTa: 'மாவட்ட நட்சத்திரம்','description': 'Ranked top 10 in your district',        iconEmoji: '⭐', qubitReward: 100 },
    { key: 'VETRI_VEERAN',   title: 'Vetri Veeran',         titleTa: 'வெற்றி வீரன்',      description: 'Cleared a government exam using Qubra',   iconEmoji: '🏆', qubitReward: 500 },
    { key: 'FIRST_BATTLE_WIN','title':'Battle Victor',      titleTa: 'போர் வெற்றியாளர்',  description: 'Won your first Battle Mode challenge',    iconEmoji: '⚔️', qubitReward: 30  },
    { key: 'COMMUNITY_HELPER','title':'Community Helper',   titleTa: 'சமூக உதவியாளர்',   description: 'Had an answer accepted in Doubt Forum',   iconEmoji: '🤝', qubitReward: 50  },
  ]
  for (const a of achievements) {
    await prisma.achievement.upsert({ where: { key: a.key }, create: a, update: {} })
  }

  // ── Sample District Cutoff Data ─────────────────────────────────────────
  const group4 = await prisma.exam.findFirst({ where: { name: { contains: 'Group 4' } } })
  if (group4) {
    const categories = ['OC', 'BC', 'MBC', 'SC', 'ST']
    const sampleDistricts = ['Chennai', 'Coimbatore', 'Madurai', 'Tirunelveli', 'Salem']
    for (const district of sampleDistricts) {
      for (const category of categories) {
        for (let year = 2019; year <= 2024; year++) {
          const baseCutoff = category === 'OC' ? 145 : category === 'BC' ? 138 :
                             category === 'MBC' ? 133 : category === 'SC' ? 125 : 118
          const variation  = (Math.random() - 0.5) * 10
          await prisma.districtCutoff.upsert({
            where:  { examId_district_category_year: { examId: group4.id, district, category, year } },
            create: { examId: group4.id, district, category, year, cutoffScore: baseCutoff + variation, totalMarks: 200, postCount: 5 },
            update: {}
          })
        }
      }
    }
  }

  console.log('✓ Seed complete')
}

seed().catch(console.error).finally(() => prisma.$disconnect())
```

---

## PART 9 — COMPLETE FILE MANIFEST

### Files to CREATE (don't exist in current tree)

```
apps/qubra-web/app/user/flash/page.tsx          ← Section 3.1
apps/qubra-web/app/user/achievements/page.tsx   ← Section 3.1
apps/qubra-web/app/user/study-plan/page.tsx     ← Section 3.1
apps/qubra-web/app/user/profile/page.tsx        ← Section 3.1
apps/qubra-web/app/user/community/ask/page.tsx  ← Section 3.1
apps/qubra-web/app/results/page.tsx             ← Section 3.1
apps/qubra-web/app/results/submit/page.tsx      ← Section 3.1
apps/qubra-web/app/test/mock/[id]/page.tsx      ← Section 3.1
apps/qubra-web/app/test/battle/[id]/page.tsx    ← Section 3.1
apps/qubra-web/app/test/result/[id]/page.tsx    ← Section 3.1
apps/qubra-web/app/creator/questions/page.tsx   ← Section 3.1
apps/qubra-web/app/creator/questions/review/page.tsx ← Section 3.1
apps/qubra-web/app/creator/analytics/page.tsx   ← Section 3.1
apps/qubra-web/app/exams/[slug]/page.tsx        ← create simple SEO page

apps/qubra-api/app/api/battle/matchmake/route.ts       ← Section 4.1
apps/qubra-api/app/api/district/route.ts               ← Section 4.2
apps/qubra-api/app/api/results/route.ts                ← Section 4.3
apps/qubra-api/app/api/results/submit/route.ts         ← Part of 4.3
apps/qubra-api/app/api/results/verify/[id]/route.ts   ← Section 4.6
apps/qubra-api/app/api/achievements/route.ts           ← Section 4.4
apps/qubra-api/app/api/achievements/share/[id]/route.ts ← Section 4.5
apps/qubra-api/app/api/parent/route.ts                 ← Create simple CRUD

packages/workers/achievements.worker.ts   ← Section 6
packages/workers/study-plan.worker.ts     ← Section 6
packages/workers/share-card.worker.ts     ← Section 6
packages/workers/parent-digest.worker.ts  ← Section 6
```

### Files to MODIFY (exist, need changes)

```
apps/qubra-web/app/user/page.tsx           ← wire to GET /dashboard
apps/qubra-web/app/user/progress/page.tsx  ← wire DistrictIntelligence + clearing probability
apps/qubra-web/app/user/tests/page.tsx     ← wire MockCatalog to real products
apps/qubra-web/app/user/wallet/page.tsx    ← add Qubit balance section
apps/qubra-web/app/test/flash/page.tsx     ← full implementation (Section 2.1)
apps/qubra-web/app/test/battle/page.tsx    ← wire matchmaking
apps/qubra-web/app/user/community/page.tsx ← wire AI answer display
apps/qubra-web/app/user/community/[id]/page.tsx ← wire answers + votes
apps/qubra-web/app/user/learn/page.tsx     ← add Knowledge Map visual using existing data
apps/qubra-web/app/user/leaderboard/page.tsx ← add district filter tab

packages/db/prisma/schema.prisma  ← add all models from Part 5
packages/db/seed.ts               ← add seed data from Part 8
packages/workers/queues.ts        ← add 4 new queues
packages/workers/index.ts         ← export 4 new workers
packages/workers/crons.ts         ← add 3 new cron jobs
```

### Files to SKIP (fully working, do not touch)

```
All auth routes and services
All admin routes and components
All payment routes and webhook
All existing test engine routes
All existing materials/marketplace routes
All existing leaderboard routes
All proctoring/integrity features
All protected-content/DRM features
All wallet (INR) routes
All creator (existing) routes
All notification system
All analytics routes
```

---

## PART 10 — BUILD ORDER FOR AGENT

Execute in this exact sequence. Each step depends on the previous.

```
STEP 1  Check & add all missing DB models to schema.prisma
STEP 2  Run prisma migrate + seed
STEP 3  Add 4 new queues to packages/workers/queues.ts
STEP 4  Create packages/workers/achievements.worker.ts
STEP 5  Create packages/workers/study-plan.worker.ts
STEP 6  Create packages/workers/share-card.worker.ts
STEP 7  Create packages/workers/parent-digest.worker.ts
STEP 8  Update packages/workers/index.ts + crons.ts
STEP 9  Create apps/qubra-api/app/api/battle/matchmake/route.ts
STEP 10 Create apps/qubra-api/app/api/district/route.ts
STEP 11 Create apps/qubra-api/app/api/results/route.ts + verify/[id]
STEP 12 Create apps/qubra-api/app/api/achievements/route.ts + share/[id]
STEP 13 Fix apps/qubra-web/app/test/flash/page.tsx (full implementation)
STEP 14 Wire apps/qubra-web/app/user/page.tsx → GET /dashboard
STEP 15 Wire apps/qubra-web/app/user/tests/page.tsx → mock test catalogue
STEP 16 Wire apps/qubra-web/app/user/wallet/page.tsx → add Qubit section
STEP 17 Wire apps/qubra-web/app/user/progress/page.tsx → district intelligence
STEP 18 Wire apps/qubra-web/app/user/community/page.tsx → doubts + AI answer
STEP 19 Wire apps/qubra-web/app/test/battle/page.tsx → matchmaking
STEP 20 Create apps/qubra-web/app/user/flash/page.tsx
STEP 21 Create apps/qubra-web/app/user/achievements/page.tsx
STEP 22 Create apps/qubra-web/app/user/study-plan/page.tsx
STEP 23 Create apps/qubra-web/app/user/profile/page.tsx
STEP 24 Create apps/qubra-web/app/user/community/ask/page.tsx
STEP 25 Create apps/qubra-web/app/results/page.tsx + submit
STEP 26 Create apps/qubra-web/app/test/mock/[id]/page.tsx
STEP 27 Create apps/qubra-web/app/test/battle/[id]/page.tsx
STEP 28 Create apps/qubra-web/app/test/result/[id]/page.tsx
STEP 29 Create apps/qubra-web/app/creator/questions/* pages
STEP 30 Create apps/qubra-web/app/creator/analytics/page.tsx
STEP 31 Update apps/qubra-web/app/user/leaderboard/page.tsx → district tab
STEP 32 Verify all API routes respond correctly
STEP 33 Run full test suite: pnpm test
STEP 34 Build & deploy: pnpm build && pm2 reload all
```

---

*Qubra Development Agent Guide — Based on actual codebase audit (587 files, 343 directories)*
*Stack: Next.js App Router · PostgreSQL · Redis · RabbitMQ · BullMQ · Prisma · Gemini AI*
*Tamil Nadu EdTech · கற்று. சாதி. வெல்லு.*