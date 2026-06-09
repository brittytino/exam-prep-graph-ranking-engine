# Qubra — Complete Developer Guide

> **For developers.** Every command, every file, every schema, every route. Read once, build completely. No vagueness.

---

## Table of Contents

1. [Foundation Setup](#1-foundation-setup)
2. [Repository Structure](#2-repository-structure)
3. [Shared Packages](#3-shared-packages)
4. [Database Schema — All New Models](#4-database-schema)
5. [API Routes — qubra-api](#5-api-routes)
6. [BullMQ Workers](#6-bullmq-workers)
7. [Cron Jobs](#7-cron-jobs)
8. [Frontend — qubra-web](#8-frontend)
9. [Key System Implementations](#9-key-systems)
10. [Environment Variables](#10-environment-variables)
11. [Build Order](#11-build-order)
12. [VPS Deployment](#12-deployment)

---

## 1. Foundation Setup

### 1.1 Prerequisites

Every developer machine must have these exact versions before touching anything else.

```bash
# Required versions
node --version   # v20.x.x (use nvm: nvm install 20 && nvm use 20)
pnpm --version   # 9.x.x   (npm i -g pnpm@latest)
psql --version   # 16.x
redis-cli ping   # PONG
```

#### PostgreSQL 16 + pgvector

```bash
# Ubuntu / Debian (VPS)
sudo apt install -y postgresql-16 postgresql-16-pgvector

# macOS
brew install postgresql@16 pgvector

# Create DB and enable extensions
psql -U postgres << SQL
CREATE DATABASE qubra;
CREATE USER qubra_user WITH PASSWORD 'yourpassword';
GRANT ALL PRIVILEGES ON DATABASE qubra TO qubra_user;
\c qubra
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;
SQL

# Redis 7
sudo apt install -y redis-server
sudo systemctl enable redis-server && sudo systemctl start redis-server
```

---

### 1.2 Dead Code — Remove First

```bash
# Run from repo root before writing any new code
rm -rf qubra-web/app/internal          # old prototype admin, replaced by /admin
rm -f  qubra-api/fix_api_errors.mjs   # scratch file
rm -f  sql-downloads.snippet           # ad-hoc SQL, not needed

# Create the /admin layout immediately (role guard - see Section 8.3)
touch qubra-web/app/admin/layout.tsx
touch qubra-web/app/admin/page.tsx
```

---

### 1.3 Monorepo Setup — Turborepo + pnpm Workspaces

Your existing `qubra-web` and `qubra-api` stay at root level. Add `packages/` alongside them.

```bash
# Install Turborepo
pnpm add -D turbo -w

# Create shared package directories
mkdir -p packages/db packages/types packages/ai packages/workers

# Init each package
for pkg in db types ai workers; do
  echo '{"name":"@qubra/'$pkg'","version":"1.0.0","main":"./src/index.ts"}' \
    > packages/$pkg/package.json
  mkdir -p packages/$pkg/src
done
```

**`pnpm-workspace.yaml`** (create at root):
```yaml
packages:
  - "qubra-web"
  - "qubra-api"
  - "packages/*"
```

**`turbo.json`** (create at root):
```json
{
  "$schema": "https://turbo.build/schema.json",
  "pipeline": {
    "build": { "dependsOn": ["^build"], "outputs": [".next/**", "dist/**"] },
    "db#generate": { "cache": false },
    "dev": { "cache": false, "persistent": true },
    "lint": { "outputs": [] }
  }
}
```

**Root `package.json` scripts:**
```json
{
  "name": "qubra",
  "private": true,
  "scripts": {
    "dev":             "turbo run dev",
    "build":           "turbo run build",
    "db:generate":     "pnpm --filter @qubra/db generate",
    "db:migrate":      "pnpm --filter @qubra/db migrate",
    "db:migrate:prod": "pnpm --filter @qubra/db migrate:prod",
    "db:studio":       "pnpm --filter @qubra/db studio",
    "db:seed":         "pnpm --filter @qubra/db seed"
  }
}
```

```bash
pnpm install
```

---

## 2. Repository Structure

```
qubra/                              # monorepo root
├── qubra-web/                      # Next.js 14 App Router (existing)
├── qubra-api/                      # Node.js Express API + workers (existing)
├── packages/
│   ├── db/                         # NEW — @qubra/db (Prisma schema lives here)
│   │   ├── prisma/schema.prisma
│   │   ├── src/index.ts
│   │   └── package.json
│   ├── types/                      # NEW — @qubra/types (shared TS interfaces)
│   │   ├── src/index.ts
│   │   └── package.json
│   ├── ai/                         # NEW — @qubra/ai (Gemini → OpenRouter → Anthropic)
│   │   ├── src/router.ts
│   │   ├── src/prompts/index.ts
│   │   └── package.json
│   └── workers/                    # NEW — @qubra/workers (all BullMQ queues)
│       ├── src/queues.ts
│       ├── src/qubit.worker.ts
│       ├── src/flash.worker.ts
│       ├── src/ocr-pipeline.worker.ts
│       ├── src/dedup.worker.ts
│       ├── src/ai-quality.worker.ts
│       ├── src/pdf-gen.worker.ts
│       ├── src/battle.worker.ts
│       ├── src/tnpsc-alerts.worker.ts
│       ├── src/current-affairs.worker.ts
│       ├── src/study-plan.worker.ts
│       ├── src/share-card.worker.ts
│       ├── src/achievements.worker.ts
│       ├── src/crons.ts
│       └── package.json
├── turbo.json
├── pnpm-workspace.yaml
├── package.json
└── .env                            # single .env at root, loaded by all packages
```

**Add to `qubra-api/package.json` and `qubra-web/package.json` dependencies:**
```json
{
  "dependencies": {
    "@qubra/db":      "workspace:*",
    "@qubra/types":   "workspace:*",
    "@qubra/ai":      "workspace:*",
    "@qubra/workers": "workspace:*"
  }
}
```

---

## 3. Shared Packages

### 3.1 @qubra/db

```
packages/db/package.json
```
```json
{
  "name": "@qubra/db",
  "version": "1.0.0",
  "main": "./src/index.ts",
  "scripts": {
    "generate":     "prisma generate",
    "migrate":      "prisma migrate dev",
    "migrate:prod": "prisma migrate deploy",
    "studio":       "prisma studio",
    "seed":         "tsx src/seed.ts"
  },
  "dependencies": { "@prisma/client": "^5.0.0" },
  "devDependencies": { "prisma": "^5.0.0", "tsx": "^4.0.0", "typescript": "^5.0.0" }
}
```

```typescript
// packages/db/src/index.ts
import { PrismaClient } from '@prisma/client'

const g = globalThis as unknown as { prisma: PrismaClient }

export const prisma = g.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query'] : []
})

if (process.env.NODE_ENV !== 'production') g.prisma = prisma

export * from '@prisma/client'
```

**Copy your existing `schema.prisma` to `packages/db/prisma/schema.prisma`, then update the top:**
```prisma
generator client {
  provider        = "prisma-client-js"
  output          = "../node_modules/.prisma/client"
  previewFeatures = ["postgresqlExtensions"]
}

datasource db {
  provider   = "postgresql"
  url        = env("DATABASE_URL")
  extensions = [vector, pg_trgm, unaccent]
}
```

---

### 3.2 @qubra/types

```typescript
// packages/types/src/index.ts

export type UserRole    = 'student' | 'creator' | 'admin'
export type Lang        = 'ta' | 'en' | 'both'
export type Category    = 'OC' | 'BC' | 'MBC' | 'SC' | 'ST' | 'BCM' | 'BCDE'

export interface QubitTxInput {
  userId:          string
  amount:          number
  reason:          string
  refId?:          string
  idempotencyKey?: string
}

export interface RawQuestion {
  textEn:        string
  textTa:        string
  optionA_en:    string;  optionA_ta: string
  optionB_en:    string;  optionB_ta: string
  optionC_en:    string;  optionC_ta: string
  optionD_en:    string;  optionD_ta: string
  correctAnswer: 'A' | 'B' | 'C' | 'D'
  explanationEn: string
  explanationTa: string
  subject:       string
  topic:         string
  difficulty:    'Easy' | 'Medium' | 'Hard'
  sourceYear?:   number
}

export interface AIQualityScore {
  total:                 number   // 0–100. auto-approve ≥80, return 60–79, reject <60
  grammar:               number
  factual:               number
  optionDistinctiveness: number
  explanation:           number
  relevance:             number
  notes:                 string
}

export interface BattleEvent {
  type:        'ANSWER_SUBMITTED' | 'NEXT_QUESTION' | 'BATTLE_ENDED'
  userId:      string
  questionId?: string
  isCorrect?:  boolean
  scores:      { challenger: number; opponent: number }
  winner?:     string
}
```

---

### 3.3 @qubra/ai

```json
// packages/ai/package.json
{
  "name": "@qubra/ai",
  "version": "1.0.0",
  "main": "./src/index.ts",
  "dependencies": {
    "@google/generative-ai": "^0.21.0",
    "@anthropic-ai/sdk":     "^0.27.0",
    "openai":                "^4.0.0",
    "ioredis":               "^5.0.0",
    "@qubra/db":             "workspace:*"
  }
}
```

```typescript
// packages/ai/src/router.ts — COMPLETE, copy as-is
import { GoogleGenerativeAI } from '@google/generative-ai'
import Anthropic              from '@anthropic-ai/sdk'
import OpenAI                 from 'openai'
import Redis                  from 'ioredis'
import { prisma }             from '@qubra/db'

const redis      = new Redis(process.env.REDIS_URL!)
const gemini     = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
const anthropic  = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
const openrouter = new OpenAI({
  apiKey:  process.env.OPENROUTER_API_KEY,
  baseURL: 'https://openrouter.ai/api/v1'
})

const today = () => new Date().toISOString().slice(0, 10)

class AIRouter {
  // provider order = priority. Skips providers over their daily limit.
  private providers = [
    {
      name: 'GEMINI_FLASH', limit: 1400,
      call: async (p: string) => {
        const m = gemini.getGenerativeModel({ model: 'gemini-1.5-flash' })
        return (await m.generateContent(p)).response.text()
      }
    },
    {
      name: 'OPENROUTER', limit: 180,
      call: async (p: string) => {
        const r = await openrouter.chat.completions.create({
          model: 'meta-llama/llama-3.1-70b-instruct:free',
          messages: [{ role: 'user', content: p }]
        })
        return r.choices[0].message.content ?? ''
      }
    },
    {
      name: 'ANTHROPIC', limit: 9999,
      call: async (p: string) => {
        const m = await anthropic.messages.create({
          model: 'claude-haiku-4-5-20251001', max_tokens: 1024,
          messages: [{ role: 'user', content: p }]
        })
        return (m.content[0] as any).text
      }
    }
  ]

  async complete(prompt: string, purpose: string, userId?: string): Promise<string> {
    for (const provider of this.providers) {
      const key  = `ai:usage:${provider.name}:${today()}`
      const used = parseInt(await redis.get(key) ?? '0')
      if (used >= provider.limit) continue

      const start = Date.now()
      try {
        const result = await provider.call(prompt)
        await redis.incr(key)
        await redis.expire(key, 86400)
        await prisma.aIUsageLog.create({ data: {
          provider:     provider.name as any,
          model:        provider.name,
          purpose,      userId,
          inputTokens:  Math.ceil(prompt.length / 4),
          outputTokens: Math.ceil(result.length / 4),
          latencyMs:    Date.now() - start,
          success:      true
        }})
        return result
      } catch (e: any) {
        if (e.status === 429) { await redis.set(key, provider.limit); continue }
        throw e
      }
    }
    throw new Error('ALL_AI_PROVIDERS_EXHAUSTED')
  }

  // Gemini Pro only — use for heavy batch tasks at off-peak hours (2 AM cron jobs)
  async completeHeavy(prompt: string, purpose: string): Promise<string> {
    const key  = `ai:usage:GEMINI_PRO:${today()}`
    const used = parseInt(await redis.get(key) ?? '0')
    if (used >= 45) throw new Error('GEMINI_PRO_LIMIT_REACHED')
    const m = gemini.getGenerativeModel({ model: 'gemini-1.5-pro' })
    await redis.incr(key)
    await redis.expire(key, 86400)
    return (await m.generateContent(prompt)).response.text()
  }

  // 768-dimensional embedding for question deduplication
  async embed(text: string): Promise<number[]> {
    const m = gemini.getGenerativeModel({ model: 'text-embedding-004' })
    return (await m.embedContent(text)).embedding.values
  }
}

export const aiRouter = new AIRouter()
export * from './prompts'
```

```typescript
// packages/ai/src/prompts/index.ts — all AI prompts (return JSON only)

export const prompts = {

  extractQuestions: (ocrText: string) => `
You are a TNPSC exam question extractor for Tamil Nadu government exams.
From the OCR text below, extract every MCQ question.
Map each to a subject from: General Tamil, General English, General Studies,
General Science, Aptitude, Current Affairs.
Return ONLY a valid JSON array, no markdown, no preamble:
[{
  "textEn":"...", "textTa":"...",
  "optionA_en":"...", "optionA_ta":"...",
  "optionB_en":"...", "optionB_ta":"...",
  "optionC_en":"...", "optionC_ta":"...",
  "optionD_en":"...", "optionD_ta":"...",
  "correctAnswer":"A",
  "explanationEn":"100 words. Cite Samacheer Kalvi chapter if applicable.",
  "explanationTa":"அதே விளக்கம் தமிழில்",
  "subject":"General Studies", "topic":"Indian Polity",
  "difficulty":"Medium", "sourceYear":2023
}]
OCR TEXT:
${ocrText}
`,

  qualityScore: (q: any) => `
Score this TNPSC MCQ question on 5 dimensions (0–100 each).
1. grammar: Tamil and English correctness
2. factual: Is the marked correct answer actually correct?
3. optionDistinctiveness: Are the 4 options clearly different from each other?
4. explanation: Is the explanation accurate and helpful?
5. relevance: Is the question relevant to the tagged topic?
total = grammar*0.15 + factual*0.35 + optionDistinctiveness*0.2 + explanation*0.15 + relevance*0.15
Return ONLY JSON, no markdown:
{"total":87,"grammar":90,"factual":95,"optionDistinctiveness":85,"explanation":80,"relevance":88,
 "notes":"Specific improvement note if total < 80, else empty string"}
QUESTION: ${JSON.stringify(q)}
`,

  currentAffairsMCQ: (newsText: string) => `
Convert this Tamil Nadu news item into 3 TNPSC-style MCQ questions.
Each must test factual knowledge directly from the news.
Return ONLY a JSON array of 3 questions in the standard format shown below.
Make options plausible but one clearly correct. Mark difficulty Easy/Medium.
NEWS: ${newsText}
`,

  doubtSolver: (question: string, topic: string, lang: string) => `
You are Qubra's expert TNPSC tutor.
${lang === 'ta' ? 'Respond in simple Tamil (Unicode script, not transliteration).' : 'Respond in simple English.'}
Answer under 200 words. Cite Samacheer Kalvi if relevant.
End with: "📚 Syllabus topic: [topic name]"
Topic context: ${topic}
Student doubt: ${question}
`,

  studyPlan: (profile: any) => `
Create a personalised TNPSC study plan.
Student: ${JSON.stringify(profile)}
Generate day-by-day entries from today until exam date.
Sundays = REST or light revision only. Final 2 weeks = TEST and REVISE only.
Return ONLY a JSON array:
[{"date":"2025-01-01","taskType":"STUDY","taskTitle":"Indian Polity — Fundamental Rights",
  "topicSlug":"indian-polity","durationMins":60}]
taskType options: STUDY | REVISE | TEST | REST | CURRENT_AFFAIRS | FLASH_CHALLENGE
`,

  testDiagnosis: (attempt: any) => `
Analyse this TNPSC mock test attempt. Give a short diagnostic.
Return ONLY JSON:
{"weakTopics":["Polity","History"],"strongTopic":"Science",
 "diagnosis":"2-sentence summary","nextAction":"Specific study recommendation",
 "predictedImprovementDays":14}
ATTEMPT: ${JSON.stringify(attempt)}
`
}
```

---

### 3.4 @qubra/workers

```json
// packages/workers/package.json
{
  "name": "@qubra/workers",
  "version": "1.0.0",
  "main": "./src/index.ts",
  "dependencies": {
    "bullmq":         "^5.0.0",
    "ioredis":        "^5.0.0",
    "@qubra/db":      "workspace:*",
    "@qubra/types":   "workspace:*",
    "@qubra/ai":      "workspace:*"
  }
}
```

```typescript
// packages/workers/src/queues.ts — single source of truth for all queues
import { Queue }  from 'bullmq'
import Redis      from 'ioredis'

export const connection = new Redis(process.env.REDIS_URL!, {
  maxRetriesPerRequest: null
})

const q = (name: string) => new Queue(name, { connection })

export const queues = {
  // ── Existing queues (keep same names) ──────────────────────────────────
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
```

---

## 4. Database Schema

> Add all new models to `packages/db/prisma/schema.prisma`. Run **one migration** after all additions.

### 4.1 Modifications to Existing Models

```prisma
// ── ADD these fields to your existing User model ──────────────────────────
model User {
  // ... your existing fields stay unchanged ...

  // New fields
  qubitBalance       Int       @default(0)   // denormalised — reconciled by ledger
  district           String?
  category           String?                  // OC | BC | MBC | SC | ST | BCM | BCDE
  examDate           DateTime?
  dailyStudyMins     Int       @default(60)
  preferredLang      String    @default("ta") // ta | en | both
  hasTakenDiagnostic Boolean   @default(false)
  isProSubscriber    Boolean   @default(false)
  proExpiresAt       DateTime?

  // New relations
  qubitLedger         QubitLedger[]
  flashAttempts       FlashChallengeAttempt[]
  mockAccesses        MockTestAccess[]
  podMemberships      StudyPodMember[]
  doubtPosts          DoubtPost[]
  doubtAnswers        DoubtAnswer[]
  battlesAsChallenger BattleSession[] @relation("BattleChallenger")
  battlesAsOpponent   BattleSession[] @relation("BattleOpponent")
  studyPlan           StudyPlan?
  vetriVeeran         VetriVeeran?
  userAchievements    UserAchievement[]
  parentLinks         ParentLink[]    @relation("StudentParent")
  uploadBatches       QuestionUploadBatch[]
}

// ── ADD these fields to your existing UserStreak model ───────────────────
// shieldsRemaining  Int       @default(1)
// shieldUsedAt      DateTime?
// lastShieldReset   DateTime?

// ── ADD these fields to your existing Question model ─────────────────────
// sourceType      QuestionSourceType  @default(MANUAL)
// aiQualityScore  Float?
// aiQualityNotes  String?
// uploadBatchId   String?
// usageCount      Int                 @default(0)

enum QuestionSourceType { MANUAL EXCEL_UPLOAD OCR_UPLOAD AI_GENERATED VIDEO_EXTRACTED }
```

---

### 4.2 New Models — Qubit Economy

```prisma
model QubitLedger {
  id             String      @id @default(cuid())
  userId         String
  user           User        @relation(fields: [userId], references: [id])
  amount         Int         // positive = earn, negative = spend
  balance        Int         // running balance AFTER this transaction
  type           QubitTxType
  reason         QubitReason
  refId          String?     // testId / flashId / battleId / materialId
  idempotencyKey String?     @unique
  createdAt      DateTime    @default(now())

  @@index([userId, createdAt])
}

enum QubitTxType { EARN SPEND CONVERT EXPIRE }

enum QubitReason {
  DAILY_LOGIN FLASH_COMPLETE FLASH_PERFECT STREAK_BONUS_7D STREAK_BONUS_30D
  STREAK_SHIELD_BONUS TEST_COMPLETE TEST_TOPRANKER BATTLE_WIN BATTLE_PARTICIPATE
  COMMUNITY_ANSWER COMMUNITY_UPVOTE REFERRAL_DIRECT REFERRAL_INDIRECT
  QUESTION_USAGE ADMIN_CREDIT INR_CONVERT
  MOCK_TEST_PURCHASE MATERIAL_PURCHASE STREAK_SHIELD_PURCHASE DOUBT_SESSION
}
```

---

### 4.3 New Models — Flash Challenge & Mock Tests

```prisma
model FlashChallenge {
  id            String                 @id @default(cuid())
  date          DateTime               @unique          // one per day
  questions     Json                   // [{questionId, order}]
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
  answers        Json           // [{questionId, selected, correct, timeMs}]
  score          Int
  totalQuestions Int
  timeTakenMs    Int
  qubitEarned    Int            @default(0)
  isPerfect      Boolean        @default(false)
  submittedAt    DateTime       @default(now())

  @@unique([flashId, userId])   // one attempt per student per day
  @@index([flashId, score(sort: Desc)])
}

model MockTestProduct {
  id              String         @id @default(cuid())
  title           String
  titleTa         String?
  examId          String
  type            MockTestType
  questionCount   Int
  durationMinutes Int
  pricePaise      Int            // 0 = free
  priceQubits     Int            // 0 = free
  isFree          Boolean        @default(false)
  isDiagnostic    Boolean        @default(false)
  isActive        Boolean        @default(true)
  accesses        MockTestAccess[]
  createdAt       DateTime       @default(now())
}

enum MockTestType { DIAGNOSTIC STANDARD FULL PREMIUM EXAM_WAR }

model MockTestAccess {
  id            String          @id @default(cuid())
  userId        String
  user          User            @relation(fields: [userId], references: [id])
  productId     String
  product       MockTestProduct @relation(fields: [productId], references: [id])
  paymentMethod MockPayMethod
  amountPaid    Int             // paise if INR, qubit count if QUBITS
  usedAt        DateTime?
  createdAt     DateTime        @default(now())

  @@unique([userId, productId])
}

enum MockPayMethod { QUBITS INR FREE EARNED }
```

---

### 4.4 New Models — Social Layer

```prisma
// ── Study Pods ────────────────────────────────────────────────────────────
model StudyPod {
  id          String            @id @default(cuid())
  name        String
  nameTa      String?
  inviteCode  String            @unique @default(cuid())
  maxMembers  Int               @default(10)
  examId      String?
  members     StudyPodMember[]
  activities  StudyPodActivity[]
  createdAt   DateTime          @default(now())
}

model StudyPodMember {
  id       String   @id @default(cuid())
  podId    String
  pod      StudyPod @relation(fields: [podId], references: [id])
  userId   String
  user     User     @relation(fields: [userId], references: [id])
  role     PodRole  @default(MEMBER)
  joinedAt DateTime @default(now())

  @@unique([podId, userId])
}

model StudyPodActivity {
  id        String          @id @default(cuid())
  podId     String
  pod       StudyPod        @relation(fields: [podId], references: [id])
  userId    String
  user      User            @relation(fields: [userId], references: [id])
  type      PodActivityType
  data      Json            // {score, streak, testTitle, ...}
  createdAt DateTime        @default(now())

  @@index([podId, createdAt(sort: Desc)])
}

enum PodRole         { ADMIN MEMBER }
enum PodActivityType { FLASH_COMPLETED FLASH_PERFECT TEST_DONE STREAK_MILESTONE JOINED }

// ── Community Doubt Forum ─────────────────────────────────────────────────
model DoubtPost {
  id           String       @id @default(cuid())
  userId       String
  user         User         @relation(fields: [userId], references: [id])
  questionId   String?
  topicId      String?
  title        String
  body         String
  imageUrl     String?
  aiAnswer     String?
  aiConfidence Float?       // 0.0–1.0. if < 0.75 escalate to community
  status       DoubtStatus  @default(OPEN)
  rewardQubits Int          @default(15)
  answerCount  Int          @default(0)
  answers      DoubtAnswer[]
  createdAt    DateTime     @default(now())

  @@index([topicId, createdAt(sort: Desc)])
}

model DoubtAnswer {
  id         String    @id @default(cuid())
  doubtId    String
  doubt      DoubtPost @relation(fields: [doubtId], references: [id])
  userId     String
  user       User      @relation(fields: [userId], references: [id])
  body       String
  isAccepted Boolean   @default(false)
  upvotes    Int       @default(0)
  createdAt  DateTime  @default(now())
}

enum DoubtStatus { OPEN ANSWERED CLOSED }

// ── Battle Mode ───────────────────────────────────────────────────────────
model BattleSession {
  id              String        @id @default(cuid())
  challengerId    String
  challenger      User          @relation("BattleChallenger", fields: [challengerId], references: [id])
  opponentId      String
  opponent        User          @relation("BattleOpponent", fields: [opponentId], references: [id])
  examId          String
  questions       Json          // [15 questionIds]
  status          BattleStatus  @default(PENDING)
  challengerScore Int           @default(0)
  opponentScore   Int           @default(0)
  winnerId        String?
  answers         BattleAnswer[]
  startedAt       DateTime?
  endedAt         DateTime?
  createdAt       DateTime      @default(now())
}

model BattleAnswer {
  id         String        @id @default(cuid())
  sessionId  String
  session    BattleSession @relation(fields: [sessionId], references: [id])
  userId     String
  questionId String
  selected   String
  isCorrect  Boolean
  answeredAt Int           // ms since battle start

  @@unique([sessionId, userId, questionId])
}

enum BattleStatus { PENDING ACTIVE COMPLETED ABANDONED }
```

---

### 4.5 New Models — Creator Pipeline

```prisma
model QuestionUploadBatch {
  id              String             @id @default(cuid())
  creatorId       String
  creator         User               @relation(fields: [creatorId], references: [id])
  sourceType      QuestionSourceType
  originalFileUrl String?
  status          BatchStatus        @default(PROCESSING)
  totalExtracted  Int                @default(0)
  totalApproved   Int                @default(0)
  totalDuplicates Int                @default(0)
  totalRejected   Int                @default(0)
  processingLog   Json?              // per-question status notes
  createdAt       DateTime           @default(now())
  updatedAt       DateTime           @updatedAt
}

enum BatchStatus { PROCESSING REVIEW APPROVED PARTIAL FAILED }

model QuestionEmbedding {
  id         String   @id @default(cuid())
  questionId String   @unique
  textHash   String   @unique   // SHA256 of normalised text (exact-match fast path)
  createdAt  DateTime @default(now())
  // NOTE: embedding column (vector(768)) is added via raw SQL in migration — see Section 4.7
}

model AIUsageLog {
  id           String     @id @default(cuid())
  provider     AIProvider
  model        String
  purpose      String
  userId       String?
  inputTokens  Int
  outputTokens Int
  latencyMs    Int
  success      Boolean
  errorCode    String?
  createdAt    DateTime   @default(now())

  @@index([provider, createdAt])
}

enum AIProvider { GEMINI_FLASH GEMINI_PRO OPENROUTER ANTHROPIC GOOGLE_VISION }
```

---

### 4.6 New Models — Tamil Nadu Intelligence & Achievements

```prisma
// ── TNPSC Alerts ─────────────────────────────────────────────────────────
model TNPSCAlert {
  id          String    @id @default(cuid())
  sourceUrl   String    @unique
  title       String
  titleTa     String?
  summary     String
  summaryTa   String?
  alertType   AlertType
  examIds     String[]
  notifiedAt  DateTime?
  publishedAt DateTime
  createdAt   DateTime  @default(now())

  @@index([alertType, createdAt(sort: Desc)])
}

enum AlertType { EXAM_DATE HALL_TICKET RESULT INTERVIEW ANSWER_KEY GENERAL }

// ── District Cutoff Data ──────────────────────────────────────────────────
model DistrictCutoff {
  id          String   @id @default(cuid())
  examId      String
  district    String
  category    String   // OC | BC | MBC | SC | ST | BCM
  year        Int
  cutoffScore Float
  totalMarks  Int
  postCount   Int?

  @@unique([examId, district, category, year])
  @@index([examId, district, category])
}

// ── Vetri Veeran — Hall of Fame ───────────────────────────────────────────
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

// ── Achievements ──────────────────────────────────────────────────────────
model Achievement {
  id          String            @id @default(cuid())
  key         String            @unique // 'FIRST_FLASH' | 'STREAK_7' | 'DISTRICT_TOP'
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

// ── Study Plan ────────────────────────────────────────────────────────────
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
  taskType     PlanTask
  taskTitle    String
  durationMins Int
  isCompleted  Boolean   @default(false)
  rescheduled  Boolean   @default(false)

  @@index([planId, date])
}

enum PlanTask { STUDY REVISE TEST REST CURRENT_AFFAIRS FLASH_CHALLENGE }

// ── Parent Dashboard ──────────────────────────────────────────────────────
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

---

### 4.7 Run the Migration

```bash
# 1. Generate the migration (do NOT apply yet)
pnpm db:migrate --name "add_qubra_v2_models" --create-only

# 2. Open the generated migration file:
# packages/db/prisma/migrations/TIMESTAMP_add_qubra_v2_models/migration.sql
# ADD these lines at the very end of the file:

-- pgvector column for question deduplication
ALTER TABLE "QuestionEmbedding"
  ADD COLUMN IF NOT EXISTS embedding vector(768);
CREATE INDEX IF NOT EXISTS question_embedding_ivfflat_idx
  ON "QuestionEmbedding" USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 100);

-- Trigram indexes for Tamil/English full-text search
CREATE INDEX IF NOT EXISTS material_name_en_trgm
  ON "Material" USING gin (name_en gin_trgm_ops);
CREATE INDEX IF NOT EXISTS material_name_ta_trgm
  ON "Material" USING gin (name_ta gin_trgm_ops);

# 3. Apply the migration
pnpm db:migrate

# 4. Regenerate Prisma client
pnpm db:generate

# 5. Seed reference data
pnpm db:seed
```

**Seed data that must exist before development (`packages/db/src/seed.ts`):**
- Tamil Nadu 38 districts (for district leaderboard)
- TNPSC Group 1/2/2A/4, VAO, TNUSRB, TN-TET exams
- DistrictCutoff historical data 2015–2024 (can be mock values initially)
- MockTestProduct records (Diagnostic free, Standard 50Q, Full 200Q)
- Achievement definitions (FIRST_FLASH, STREAK_7, DISTRICT_TOP_10, etc.)

---

## 5. API Routes

### 5.1 Router Pattern

All new routers live in `qubra-api/src/routes/`. Use this exact pattern:

```typescript
// qubra-api/src/routes/[feature].router.ts
import { Router }                      from 'express'
import { prisma }                      from '@qubra/db'
import { queues }                      from '@qubra/workers'
import { auth, requireRole, requirePro } from '../middleware/auth'

const router = Router()

router.get('/', auth, async (req, res) => {
  try {
    // logic
    res.json({ success: true, data: {} })
  } catch (e) {
    res.status(500).json({ success: false, error: (e as Error).message })
  }
})

export default router
```

**Register all new routers in `qubra-api/src/app.ts`:**

```typescript
import qubitRouter        from './routes/qubits.router'
import flashRouter        from './routes/flash.router'
import mockRouter         from './routes/mock.router'
import battleRouter       from './routes/battle.router'
import podsRouter         from './routes/pods.router'
import communityRouter    from './routes/community.router'
import creatorPipeRouter  from './routes/creator-pipeline.router'
import districtRouter     from './routes/district.router'
import aiRouter           from './routes/ai.router'
import alertsRouter       from './routes/alerts.router'
import resultsRouter      from './routes/results.router'
import achievementsRouter from './routes/achievements.router'
import parentRouter       from './routes/parent.router'

app.use('/api/qubits',       qubitRouter)
app.use('/api/flash',        flashRouter)
app.use('/api/mock',         mockRouter)
app.use('/api/battle',       battleRouter)
app.use('/api/pods',         podsRouter)
app.use('/api/community',    communityRouter)
app.use('/api/creator',      creatorPipeRouter)
app.use('/api/district',     districtRouter)
app.use('/api/ai',           aiRouter)
app.use('/api/alerts',       alertsRouter)
app.use('/api/results',      resultsRouter)
app.use('/api/achievements', achievementsRouter)
app.use('/api/parent',       parentRouter)
```

---

### 5.2 All New Endpoints

#### `/api/qubits` — Qubit Economy

| Method | Path               | Auth    | What it does |
|--------|--------------------|---------|---|
| GET    | `/balance`         | student | Returns `qubitBalance` + last 10 ledger entries |
| GET    | `/history`         | student | Paginated QubitLedger for user |
| POST   | `/convert`         | student | Deducts from INR wallet, credits Qubits. Body: `{amountPaise}` |

**`/api/qubits/convert` implementation:**
```typescript
router.post('/convert', auth, async (req, res) => {
  const { amountPaise } = req.body
  const RATE       = parseInt(process.env.QUBIT_TO_PAISE_RATE || '10')
  const qubitsToAdd = Math.floor(amountPaise / RATE)

  await prisma.$transaction(async (tx) => {
    await tx.wallet.update({
      where: { userId: req.user.id },
      data:  { balancePaise: { decrement: amountPaise } }
    })
    await queues.qubit.add('credit_qubits', {
      userId: req.user.id, amount: qubitsToAdd, reason: 'INR_CONVERT',
      idempotencyKey: `convert-${req.user.id}-${Date.now()}`
    })
  })
  res.json({ success: true, qubitsAdded: qubitsToAdd })
})
```

---

#### `/api/flash` — Flash Challenge

| Method | Path            | Auth    | What it does |
|--------|-----------------|---------|---|
| GET    | `/today`        | student | Today's FlashChallenge + user's attempt status (`null` = not started) |
| POST   | `/start`        | student | Creates attempt. Returns questions WITHOUT answers. 409 if already started. |
| POST   | `/submit`       | student | Grades server-side. Enqueues: qubit earn, leaderboard update, streak, achievements. |
| GET    | `/leaderboard`  | student | Redis ZRANGE on `leaderboard:flash:{date}:{district}`. Top 100 + caller rank. |
| GET    | `/history`      | student | Last 30 days of flash scores for user. |

---

#### `/api/mock` — Mock Tests

| Method | Path                     | Auth    | What it does |
|--------|--------------------------|---------|---|
| GET    | `/catalog`               | student | All MockTestProducts for user's exam + `hasAccess` flag. |
| POST   | `/purchase`              | student | Deducts Qubits or INR. Creates MockTestAccess. Free diagnostic = no charge + set `hasTakenDiagnostic=true`. |
| POST   | `/start/:productId`      | student | Validates access. Adaptive Q selection. Creates TestSession. Returns questions. |
| POST   | `/submit/:sessionId`     | student | Grades test. Enqueues analytics, leaderboard, qubit, achievements. Returns `attemptId`. |
| GET    | `/result/:attemptId`     | student | Full result + AI diagnosis from `prompts.testDiagnosis()`. Cache result after first generation. |

---

#### `/api/battle` — Battle Mode (SSE)

| Method | Path                    | Auth    | What it does |
|--------|-------------------------|---------|---|
| POST   | `/challenge/:targetId`  | student | Creates BattleSession PENDING. Sends push notification to opponent. |
| POST   | `/matchmake`            | student | Random opponent match by exam + readiness bracket from Redis queue. |
| POST   | `/:id/accept`           | student | Sets status ACTIVE. Both players receive SSE `BATTLE_STARTED` event. |
| POST   | `/:id/answer`           | student | Enqueues `battle:process_answer`. Worker publishes score via Redis pub/sub → SSE. |
| GET    | `/:id/stream`           | student | **SSE stream** — real-time battle events. See implementation in Section 9.4. |
| GET    | `/:id/result`           | student | Final scores + winner + Qubit awards. |

---

#### `/api/pods` — Study Pods

| Method | Path               | Auth          | What it does |
|--------|--------------------|---------------|---|
| POST   | `/create`          | student       | Creates StudyPod. Creator = ADMIN member. |
| GET    | `/my`              | student       | All pods user belongs to with member counts and weekly stats. |
| POST   | `/join/:inviteCode`| student       | Joins pod if under `maxMembers`. 409 if full. |
| GET    | `/:id/feed`        | student+member| Paginated StudyPodActivity. |
| GET    | `/:id/stats`       | student+member| This week's study stats per member. |
| POST   | `/:id/leave`       | student+member| Removes member. Transfers ADMIN if needed. |

---

#### `/api/community` — Doubt Forum

| Method | Path                    | Auth    | What it does |
|--------|-------------------------|---------|---|
| GET    | `/doubts`               | student | Paginated doubts. Filter: `topicId`, `status`, `examId`, `unanswered`. |
| POST   | `/doubts`               | student | Creates DoubtPost. **Immediately enqueues AI answer job**. |
| GET    | `/doubts/:id`           | student | Doubt thread + all answers + AI response. |
| POST   | `/doubts/:id/answer`    | student | Adds DoubtAnswer. If accepted, credits 15 Qubits to answerer. |
| POST   | `/doubts/:id/vote`      | student | Upvote AI or human answer. `+1` or `-1`. |

---

#### `/api/creator` — Creator Pipeline

| Method | Path                          | Auth    | What it does |
|--------|-------------------------------|---------|---|
| POST   | `/upload/excel`               | creator | Multer → Cloudinary → create batch → enqueue `ocrPipeline:extract_questions` |
| POST   | `/upload/ocr`                 | creator | Same as above but sourceType = OCR_UPLOAD |
| GET    | `/batches`                    | creator | List all upload batches with status and counts. |
| GET    | `/batches/:id`                | creator | Batch detail with per-question processing log. **Poll this for status.** |
| GET    | `/questions`                  | creator | All creator's questions, filterable by `status`, `batchId`. |
| POST   | `/questions/:id/override`     | creator | Creator confirms a SIMILAR_VERIFY question is unique. Required justification. |
| POST   | `/questions/generate-pdf`     | creator | Validates questionIds are APPROVED + belong to creator. Enqueues `pdfGen:assemble_pdf`. |

---

#### `/api/district` — District Intelligence

| Method | Path          | Auth    | What it does |
|--------|---------------|---------|---|
| GET    | `/leaderboard`| student | Leaderboard filtered to user's district. Params: `period=daily\|weekly\|monthly`. |
| GET    | `/cutoffs`    | student | Historical DistrictCutoff records for user's exam + district + category. |
| GET    | `/predictor`  | Pro only| Clearing probability + predicted cutoff. Uses logistic regression (Section 9.5). |
| GET    | `/benchmarks` | student | User rank vs. all Qubra students with same exam + days remaining. |

---

#### `/api/ai` — AI Features

| Method | Path                   | Auth    | What it does |
|--------|------------------------|---------|---|
| POST   | `/doubt`               | student | Sends doubt to Gemini via aiRouter. Deducts 20 Qubits if over 5 free/day. |
| POST   | `/explain/:questionId` | student | AI explanation of a question. Cached in Redis for 24h. |
| POST   | `/study-plan/generate` | student | Enqueues `studyPlan:generate_plan`. Returns `jobId` for polling. |
| GET    | `/study-plan`          | student | Returns current StudyPlan with all entries. |
| POST   | `/study-plan/complete` | student | Body: `{entryId}`. Marks StudyPlanEntry.isCompleted = true. |

---

#### `/api/alerts` — TNPSC Alerts

| Method | Path             | Auth    | What it does |
|--------|------------------|---------|---|
| GET    | `/tnpsc`         | student | Recent TNPSCAlerts relevant to user's exam. Last 20. |
| POST   | `/tnpsc/scrape`  | admin   | Manually trigger TNPSC scraper (also runs via cron). |

---

#### `/api/results` — Vetri Veeran

| Method | Path            | Auth    | What it does |
|--------|-----------------|---------|---|
| GET    | `/vetri-veeran` | public  | Paginated verified VetriVeeran records. Filter: `examId`, `district`, `year`. |
| POST   | `/submit`       | student | Submit result for verification. Creates unverified VetriVeeran record. |
| POST   | `/verify/:id`   | admin   | Mark as verified. Trigger achievement + share card for student. |

---

#### `/api/achievements`, `/api/streak`, `/api/parent`

| Method | Path                        | Auth         | What it does |
|--------|-----------------------------|--------------|---|
| GET    | `/achievements/my`          | student      | User's earned achievements + locked achievements. |
| POST   | `/achievements/share/:id`   | student      | Generates share card. Enqueues `shareCard` worker. Returns URL when done. |
| POST   | `/streak/use-shield`        | student      | Consumes one StreakShield. 400 if no shields remaining. |
| POST   | `/streak/purchase-shield`   | student      | Deducts 30 Qubits. Increments `shieldsRemaining`. |
| POST   | `/parent/link`              | student      | Creates ParentLink with WhatsApp number. |
| GET    | `/parent/my`                | student      | List parent links. |

---

## 6. BullMQ Workers

### 6.1 Qubit Worker — The Most Critical One

> **Rule:** `transactQubits()` is the ONLY function that modifies `qubitBalance`. Never update it directly from API code.

```typescript
// packages/workers/src/qubit.worker.ts
import { Worker }  from 'bullmq'
import { prisma }  from '@qubra/db'
import { connection } from './queues'

// Called from all other workers and API routes that earn/spend Qubits
export async function transactQubits(
  userId:         string,
  amount:         number,
  reason:         string,
  refId?:         string,
  idempotencyKey?: string
) {
  // Idempotency: if key exists, return existing record (safe to call twice)
  if (idempotencyKey) {
    const existing = await prisma.qubitLedger.findUnique({
      where: { idempotencyKey }
    })
    if (existing) return existing
  }

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.findUniqueOrThrow({
      where:  { id: userId },
      select: { qubitBalance: true }
    })

    const newBalance = user.qubitBalance + amount
    if (newBalance < 0) throw new Error('INSUFFICIENT_QUBITS')

    const [, ledger] = await Promise.all([
      tx.user.update({
        where: { id: userId },
        data:  { qubitBalance: newBalance }
      }),
      tx.qubitLedger.create({ data: {
        userId, amount, balance: newBalance,
        type:          amount > 0 ? 'EARN' : 'SPEND',
        reason:        reason as any,
        refId,         idempotencyKey
      }})
    ])

    return ledger
  }, { isolationLevel: 'Serializable' })
}

export const qubitWorker = new Worker('qubra_qubit', async (job) => {
  const { userId, amount, reason, refId, idempotencyKey } = job.data
  return transactQubits(userId, amount, reason, refId, idempotencyKey)
}, { connection, concurrency: 10 })
```

---

### 6.2 Flash Challenge Worker

```typescript
// packages/workers/src/flash.worker.ts
import { Worker }        from 'bullmq'
import { prisma }        from '@qubra/db'
import { connection, queues } from './queues'
import Redis             from 'ioredis'
import { transactQubits } from './qubit.worker'

const redis = new Redis(process.env.REDIS_URL!)

export const flashWorker = new Worker('qubra_flash', async (job) => {

  // ── build_daily_challenge — runs at 4:30 AM ──────────────────────────
  if (job.name === 'build_daily_challenge') {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const existing = await prisma.flashChallenge.findUnique({ where: { date: today } })
    if (existing) return  // idempotent

    // 5 current affairs questions (generated at 5 AM by current_affairs worker)
    const caQuestions = await prisma.question.findMany({
      where:   { sourceType: 'AI_GENERATED', createdAt: { gte: today } },
      orderBy: { createdAt: 'desc' },
      take:    5
    })

    // 5 subject questions — weighted toward platform-wide weak topics
    const weakTopics = await prisma.$queryRaw<any[]>`
      SELECT "topicId", AVG(accuracy) as avg_acc
      FROM "UserTopicStat"
      WHERE accuracy < 50
      GROUP BY "topicId"
      ORDER BY avg_acc ASC LIMIT 3
    `
    const subjectQs = await prisma.question.findMany({
      where:   { topicId: { in: weakTopics.map(t => t.topicId) }, status: 'approved' },
      orderBy: { usageCount: 'asc' },  // prefer less-used questions
      take:    5
    })

    const allQuestions = [...caQuestions, ...subjectQs].slice(0, 10)
    await prisma.flashChallenge.create({ data: {
      date:      today,
      questions: allQuestions.map((q, i) => ({ questionId: q.id, order: i })),
      opensAt:   new Date(today.getTime() + 7 * 3_600_000),         // 7:00 AM
      closesAt:  new Date(today.getTime() + 23 * 3_600_000 + 59 * 60_000) // 11:59 PM
    }})
  }

  // ── score_submission — runs when student submits flash attempt ────────
  if (job.name === 'score_submission') {
    const { attemptId, userId, isPerfect, score, district } = job.data

    const qubitAmount = isPerfect
      ? parseInt(process.env.QUBIT_FLASH_PERFECT || '25')
      : parseInt(process.env.QUBIT_FLASH_COMPLETE || '10')

    // 1. Award Qubits
    await transactQubits(userId, qubitAmount,
      isPerfect ? 'FLASH_PERFECT' : 'FLASH_COMPLETE',
      attemptId, `flash-reward-${attemptId}`
    )

    // 2. Update Redis leaderboard (district-aware)
    // Score formula: (correct * 1_000_000) + (1_000_000 - timeTakenMs)
    // ensures: same correct count → faster time ranks higher
    const dateStr  = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    const distKey  = `leaderboard:flash:${dateStr}:${district ?? 'all'}`
    const globalKey = `leaderboard:flash:${dateStr}:all`
    await redis.zadd(distKey, score, userId)
    await redis.zadd(globalKey, score, userId)
    await redis.expire(distKey, 172_800)   // 48h
    await redis.expire(globalKey, 172_800)

    // 3. Keep streak alive
    await queues.streak.add('update_streak', { userId, activityType: 'FLASH' })

    // 4. Check achievements
    await queues.achievements.add('check_and_award', {
      userId, event: 'FLASH_SUBMITTED', data: { isPerfect, score }
    })
  }

}, { connection, concurrency: 5 })
```

---

### 6.3 Creator Pipeline Workers

```typescript
// packages/workers/src/ocr-pipeline.worker.ts
import { Worker }          from 'bullmq'
import * as XLSX           from 'xlsx'
import { ImageAnnotatorClient } from '@google-cloud/vision'
import { prisma }          from '@qubra/db'
import { aiRouter, prompts } from '@qubra/ai'
import { connection, queues }  from './queues'

export const ocrPipelineWorker = new Worker('qubra_ocr_pipeline', async (job) => {
  const { batchId, fileUrl, sourceType } = job.data
  let rawQuestions: any[]

  if (sourceType === 'EXCEL_UPLOAD') {
    const buf  = await fetch(fileUrl).then(r => r.arrayBuffer())
    const wb   = XLSX.read(buf, { type: 'buffer' })
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]])
    rawQuestions = rows.map(mapExcelRowToQuestion)  // map column names to RawQuestion shape
  } else {
    // OCR path
    const visionClient = new ImageAnnotatorClient({
      credentials: JSON.parse(process.env.GOOGLE_CLOUD_VISION_KEY!)
    })
    const [result] = await visionClient.textDetection(fileUrl)
    const ocrText  = result.textAnnotations?.[0]?.description ?? ''
    const jsonStr  = await aiRouter.complete(prompts.extractQuestions(ocrText), 'question_extraction')
    rawQuestions   = JSON.parse(jsonStr.replace(/```json|```/g, '').trim())
  }

  await prisma.questionUploadBatch.update({
    where: { id: batchId },
    data:  { totalExtracted: rawQuestions.length, status: 'REVIEW' }
  })

  // Enqueue one dedup job per extracted question
  for (const q of rawQuestions) {
    await queues.dedup.add('hash_check', { question: q, batchId }, {
      attempts: 3,
      backoff:  { type: 'exponential', delay: 2000 }
    })
  }
}, { connection, concurrency: 3 })
```

```typescript
// packages/workers/src/dedup.worker.ts
import { Worker }       from 'bullmq'
import { createHash }   from 'crypto'
import { prisma }       from '@qubra/db'
import { aiRouter }     from '@qubra/ai'
import { connection, queues } from './queues'

export const dedupWorker = new Worker('qubra_dedup', async (job) => {
  const { question, batchId } = job.data

  // Normalise text: lowercase + strip punctuation + trim
  const normalised = (question.textEn + ' ' + question.textTa)
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .trim()
  const hash = createHash('sha256').update(normalised).digest('hex')

  // ── Stage 1: Exact hash match ──────────────────────────────────────────
  const exactMatch = await prisma.questionEmbedding.findUnique({
    where: { textHash: hash }
  })
  if (exactMatch) {
    await updateBatchLog(batchId, question, 'EXACT_DUPLICATE', exactMatch.questionId)
    return
  }

  // ── Stage 2: Semantic similarity via pgvector ──────────────────────────
  const embedding    = await aiRouter.embed(normalised)
  const embeddingStr = `[${embedding.join(',')}]`

  const similar = await prisma.$queryRaw<any[]>`
    SELECT "questionId", 1 - (embedding <=> ${embeddingStr}::vector) AS sim
    FROM "QuestionEmbedding"
    WHERE 1 - (embedding <=> ${embeddingStr}::vector) > 0.75
    ORDER BY sim DESC
    LIMIT 3
  `

  const topSim = similar[0]?.sim ?? 0

  if (topSim > 0.95) {
    await updateBatchLog(batchId, question, 'AUTO_REJECTED', similar[0].questionId)
    return
  }
  if (topSim > 0.75) {
    await updateBatchLog(batchId, question, 'SIMILAR_VERIFY', similar[0].questionId)
    return
  }

  // Unique — send to AI quality check
  await queues.aiQuality.add('score_question', {
    question, batchId, hash, embedding
  })
}, { connection, concurrency: 5 })

// Helper to update batch processing log
async function updateBatchLog(batchId: string, question: any, status: string, matchId?: string, notes?: string) {
  const batch = await prisma.questionUploadBatch.findUnique({ where: { id: batchId } })
  const log   = (batch?.processingLog as any[]) ?? []
  log.push({ question: question.textEn.slice(0, 80), status, matchId, notes })

  const update: any = { processingLog: log }
  if (status === 'EXACT_DUPLICATE' || status === 'AUTO_REJECTED') update.totalDuplicates = { increment: 1 }
  if (status === 'AUTO_REJECTED') update.totalRejected = { increment: 1 }

  await prisma.questionUploadBatch.update({ where: { id: batchId }, data: update })
}
```

```typescript
// packages/workers/src/ai-quality.worker.ts
import { Worker }      from 'bullmq'
import { cuid }        from '@paralleldrive/cuid2'
import { prisma }      from '@qubra/db'
import { aiRouter, prompts } from '@qubra/ai'
import { connection }  from './queues'

export const aiQualityWorker = new Worker('qubra_ai_quality', async (job) => {
  const { question, batchId, hash, embedding } = job.data

  const raw   = await aiRouter.complete(prompts.qualityScore(question), 'quality_score')
  const score = JSON.parse(raw.replace(/```json|```/g, '').trim())

  if (score.total >= 80) {
    // Auto-approve: insert Question + save embedding
    const q = await prisma.question.create({
      data: {
        textEn:        question.textEn,
        textTa:        question.textTa,
        optionAEn:     question.optionA_en,
        optionATa:     question.optionA_ta,
        optionBEn:     question.optionB_en,
        optionBTa:     question.optionB_ta,
        optionCEn:     question.optionC_en,
        optionCTa:     question.optionC_ta,
        optionDEn:     question.optionD_en,
        optionDTa:     question.optionD_ta,
        correctAnswer: question.correctAnswer,
        explanationEn: question.explanationEn,
        explanationTa: question.explanationTa,
        subject:       question.subject,
        difficulty:    question.difficulty,
        sourceType:    'EXCEL_UPLOAD',
        uploadBatchId: batchId,
        aiQualityScore:score.total,
        status:        'approved'
      }
    })
    // Save embedding via raw SQL (pgvector column)
    await prisma.$executeRaw`
      INSERT INTO "QuestionEmbedding" (id, "questionId", "textHash", embedding)
      VALUES (${cuid()}, ${q.id}, ${hash}, ${`[${embedding.join(',')}]`}::vector)
    `
    await prisma.questionUploadBatch.update({
      where: { id: batchId },
      data:  { totalApproved: { increment: 1 } }
    })
  } else if (score.total >= 60) {
    await updateBatchLog(batchId, question, 'NEEDS_IMPROVEMENT', undefined, score.notes)
  } else {
    await updateBatchLog(batchId, question, 'REJECTED', undefined, score.notes)
    await prisma.questionUploadBatch.update({
      where: { id: batchId },
      data:  { totalRejected: { increment: 1 } }
    })
  }
}, { connection, concurrency: 3 })
```

---

### 6.4 PDF Generation Worker

```typescript
// packages/workers/src/pdf-gen.worker.ts
// Install: pnpm add pdfkit @types/pdfkit
import { Worker }   from 'bullmq'
import PDFDocument  from 'pdfkit'
import { prisma }   from '@qubra/db'
import { connection } from './queues'
import { v2 as cloudinary } from 'cloudinary'

export const pdfGenWorker = new Worker('qubra_pdf_gen', async (job) => {
  const { questionIds, creatorId, title, pricePaise } = job.data

  const [questions, creator] = await Promise.all([
    prisma.question.findMany({ where: { id: { in: questionIds } } }),
    prisma.user.findUnique({ where: { id: creatorId } })
  ])

  // Build PDF
  const doc    = new PDFDocument({ size: 'A4', margin: 50 })
  const chunks: Buffer[] = []
  doc.on('data', c => chunks.push(c))

  // Header
  doc.fontSize(20).font('Helvetica-Bold').text('QUBRA', { align: 'center' })
  doc.fontSize(14).text(title, { align: 'center' })
  doc.fontSize(10).text(`Author: ${creator?.fullName}`, { align: 'center' })
  doc.moveDown(2)

  // Structural watermark (repeated text pattern at 5% opacity)
  doc.save()
  doc.opacity(0.05)
  doc.fontSize(40).rotate(-45, { origin: [300, 400] })
  doc.text(`QUBRA · ${creator?.email} · ${job.id}`, 50, 200, {
    lineBreak: false, width: 600
  })
  doc.restore()

  // Questions
  questions.forEach((q, i) => {
    doc.fontSize(11).font('Helvetica-Bold')
       .text(`${i + 1}. ${q.textEn}`)
    doc.fontSize(10).font('Helvetica')
       .text(`   A) ${q.optionAEn}`)
       .text(`   B) ${q.optionBEn}`)
       .text(`   C) ${q.optionCEn}`)
       .text(`   D) ${q.optionDEn}`)
    doc.moveDown()
  })
  doc.end()

  await new Promise(resolve => doc.on('end', resolve))
  const pdfBuffer = Buffer.concat(chunks)

  // Upload to Cloudinary (private bucket)
  const uploadResult = await new Promise<any>((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      { folder: 'materials', resource_type: 'raw', access_mode: 'authenticated' },
      (err, result) => err ? reject(err) : resolve(result)
    ).end(pdfBuffer)
  })

  // Create Material record + publish
  await prisma.material.create({ data: {
    creatorId,
    title,
    fileUrl:       uploadResult.secure_url,
    pricePaise,
    questionCount: questions.length,
    status:        'published'
  }})
}, { connection, concurrency: 2 })
```

---

### 6.5 Current Affairs Worker

```typescript
// packages/workers/src/current-affairs.worker.ts
import { Worker }      from 'bullmq'
import * as cheerio    from 'cheerio'
import { prisma }      from '@qubra/db'
import { aiRouter, prompts } from '@qubra/ai'
import { connection }  from './queues'

const NEWS_SOURCES = [
  'https://feeds.feedburner.com/dinamalar',   // RSS feed
  'https://www.thenewsminute.com/tamil-nadu', // scrape
]

export const currentAffairsWorker = new Worker('qubra_current_affairs', async (job) => {
  if (job.name !== 'scrape_news') return

  for (const url of NEWS_SOURCES) {
    try {
      const html = await fetch(url).then(r => r.text())
      const $    = cheerio.load(html)
      const items: string[] = []

      // Extract headlines — adjust selectors per source
      $('item description, article p').each((_, el) => {
        const text = $(el).text().trim()
        if (text.length > 100) items.push(text.slice(0, 500))
      })

      for (const newsText of items.slice(0, 5)) {
        const jsonStr = await aiRouter.complete(
          prompts.currentAffairsMCQ(newsText),
          'current_affairs_generation'
        )
        const questions = JSON.parse(jsonStr.replace(/```json|```/g, '').trim())

        for (const q of questions) {
          // Insert as AI_GENERATED question — skips dedup (auto-trusted)
          await prisma.question.create({
            data: { ...q, sourceType: 'AI_GENERATED', status: 'approved' }
          })
        }
      }
    } catch (e) {
      console.error(`News scrape failed for ${url}:`, e)
      // Continue with next source, don't throw
    }
  }
}, { connection, concurrency: 2 })
```

---

### 6.6 TNPSC Alerts Worker

```typescript
// packages/workers/src/tnpsc-alerts.worker.ts
import { Worker }      from 'bullmq'
import * as cheerio    from 'cheerio'
import { prisma }      from '@qubra/db'
import { aiRouter, prompts } from '@qubra/ai'
import { connection, queues } from './queues'

export const tnpscAlertsWorker = new Worker('qubra_tnpsc_alerts', async (job) => {
  const sources = [
    { url: 'https://www.tnpsc.gov.in/notifications.html', selector: 'table td a' },
  ]

  for (const source of sources) {
    const html  = await fetch(source.url).then(r => r.text())
    const $     = cheerio.load(html)
    const links: { title: string; url: string }[] = []

    $(source.selector).each((_, el) => {
      const title = $(el).text().trim()
      const href  = $(el).attr('href') ?? ''
      if (title && href) links.push({ title, url: href.startsWith('http') ? href : `https://www.tnpsc.gov.in/${href}` })
    })

    for (const link of links.slice(0, 10)) {
      const existing = await prisma.tNPSCAlert.findFirst({ where: { sourceUrl: link.url } })
      if (existing) continue  // already processed

      // Summarise via AI
      const raw = await aiRouter.complete(`
        Classify this TNPSC notification and summarise in Tamil and English.
        Return JSON: {"title":"...", "titleTa":"...", "summary":"...", "summaryTa":"...",
                      "alertType":"EXAM_DATE|HALL_TICKET|RESULT|INTERVIEW|ANSWER_KEY|GENERAL",
                      "examIds":["group4","group2"]}
        TITLE: ${link.title}
      `, 'tnpsc_alert_classify')

      const parsed = JSON.parse(raw.replace(/```json|```/g, '').trim())
      const alert  = await prisma.tNPSCAlert.create({ data: {
        sourceUrl:   link.url,
        ...parsed,
        publishedAt: new Date()
      }})

      // Push to all relevant students
      await queues.notifications.add('send_push', {
        examIds:  parsed.examIds,
        alertId:  alert.id,
        title:    parsed.titleTa || parsed.title,
        body:     parsed.summaryTa || parsed.summary,
        urgency:  alert.alertType === 'HALL_TICKET' ? 'HIGH' : 'NORMAL'
      })
    }
  }
}, { connection, concurrency: 1 })
```

---

## 7. Cron Jobs

```typescript
// packages/workers/src/crons.ts
// Call registerCrons() once at server startup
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
    await job.q.upsertJobScheduler(job.name, { pattern: job.cron }, {
      name: job.name,
      data: {},
      opts: { removeOnComplete: 50, removeOnFail: 10 }
    })
  }
  console.log(`✓ ${jobs.length} cron jobs registered`)
}
```

**Add to `qubra-api/src/server.ts`:**
```typescript
import { registerCrons } from '@qubra/workers/src/crons'
// ... after express app starts:
await registerCrons()
```

---

## 8. Frontend

### 8.1 Complete Route Tree

```
qubra-web/app/
│
├── layout.tsx                     MODIFY — add QubitBalanceProvider, TNPSCAlertBanner
├── page.tsx                       MODIFY — add district stats, Vetri Veeran feed, flash CTA
│
├── login/page.tsx                 MODIFY — add WhatsApp OTP fallback
├── onboarding/page.tsx            MODIFY — add district, category, examDate, daily study goal
│
├── results/                       NEW
│   ├── page.tsx                           Vetri Veeran public results board
│   └── submit/page.tsx                    Submit exam result form
│
├── exams/[slug]/page.tsx          NEW — SEO exam landing pages
│
├── test/
│   ├── live/page.tsx              KEEP — existing test runner
│   ├── mock/[id]/page.tsx         NEW — full mock test room (proctored)
│   ├── flash/page.tsx             NEW — flash challenge room (timed, one Q at a time)
│   ├── battle/
│   │   ├── page.tsx               NEW — battle lobby + matchmaking
│   │   └── [id]/page.tsx          NEW — live 1v1 battle room (SSE)
│   └── result/[id]/page.tsx       NEW — test result with AI diagnosis
│
├── user/
│   ├── layout.tsx                 MODIFY — add Qubit badge in nav
│   ├── page.tsx                   MODIFY — add flash CTA card, pod feed, burnout, readiness
│   ├── analytics/page.tsx         KEEP
│   ├── bookmarks/page.tsx         KEEP
│   ├── downloads/page.tsx         KEEP
│   ├── help/page.tsx              KEEP
│   ├── leaderboard/page.tsx       MODIFY — add district filter tab
│   ├── learn/page.tsx             MODIFY — add Knowledge Map visual
│   ├── materials/page.tsx         KEEP
│   ├── payments/page.tsx          KEEP
│   ├── progress/page.tsx          MODIFY — add cutoff chart, clearing probability (Pro)
│   ├── revision/page.tsx          KEEP
│   ├── settings/page.tsx          KEEP
│   ├── tests/page.tsx             MODIFY — add mock test catalogue tab
│   ├── flash/page.tsx             NEW — flash history, weekly scores
│   ├── wallet/page.tsx            NEW — INR + Qubit balance, top-up, ledger history
│   ├── pods/
│   │   ├── page.tsx               NEW — pod list, create, join by invite code
│   │   └── [id]/page.tsx          NEW — pod activity feed, member weekly stats
│   ├── community/
│   │   ├── page.tsx               NEW — doubt feed, filter by topic/exam
│   │   ├── ask/page.tsx           NEW — post a new doubt (text + photo upload)
│   │   └── [id]/page.tsx          NEW — doubt thread + AI answer + human answers
│   ├── study-plan/page.tsx        NEW — AI study plan calendar view
│   ├── profile/page.tsx           NEW — public profile, badges, Vetri Veeran status
│   └── achievements/page.tsx      NEW — badge collection + share cards
│
├── creator/
│   ├── layout.tsx                 KEEP
│   ├── page.tsx                   KEEP
│   ├── earnings/page.tsx          KEEP
│   ├── materials/page.tsx         KEEP
│   ├── onboarding/page.tsx        KEEP
│   ├── submissions/page.tsx       KEEP
│   ├── upload/page.tsx            MODIFY — redesign as 3-pathway wizard
│   ├── questions/
│   │   ├── page.tsx               NEW — question bank, filter by batch/status
│   │   ├── review/page.tsx        NEW — review SIMILAR_VERIFY flagged questions
│   │   └── [id]/page.tsx          NEW — edit individual question
│   ├── analytics/page.tsx         NEW — earnings, question usage count, material views
│   └── live/
│       ├── page.tsx               NEW — upcoming + past live sessions
│       └── schedule/page.tsx      NEW — schedule a new live session
│
├── admin/
│   ├── layout.tsx                 NEW (PRIORITY — role guard, see below)
│   ├── page.tsx                   NEW — system health: AI usage, queue depths, revenue
│   ├── users/page.tsx             NEW
│   ├── creators/page.tsx          NEW — approve/reject creators, KYC status
│   ├── questions/page.tsx         NEW — override AI quality decisions
│   ├── materials/page.tsx         NEW
│   ├── payouts/page.tsx           NEW — failed auto-payouts needing manual action
│   ├── ai-logs/page.tsx           NEW — AI usage per provider, cost breakdown
│   ├── tnpsc-alerts/page.tsx      NEW — view + manually trigger scraper
│   ├── leaderboard/page.tsx       NEW
│   └── anti-piracy/page.tsx       KEEP — moved from old location
│
└── internal/                      DELETE ENTIRE FOLDER
```

---

### 8.2 Admin Layout (Create This First)

```tsx
// qubra-web/app/admin/layout.tsx
import { redirect }      from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions }   from '@/lib/auth'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'admin') redirect('/login')

  return (
    <div className="flex min-h-screen bg-[#0a0a0f]">
      <aside className="w-56 border-r border-white/5 p-4 fixed top-0 bottom-0 overflow-y-auto">
        <div className="text-orange-400 font-bold text-lg mb-6">Qubra Admin</div>
        {/* sidebar links */}
      </aside>
      <main className="flex-1 ml-56 p-8">{children}</main>
    </div>
  )
}
```

---

### 8.3 Key New Components

| Component             | Path                                    | Notes |
|-----------------------|-----------------------------------------|-------|
| `QubitBadge`          | `components/ui/QubitBadge.tsx`          | ◆ icon + balance. Animates on earn. Uses Zustand store. |
| `FlashChallengeCard`  | `components/flash/FlashCard.tsx`        | Dashboard card: not started / score / countdown to close. |
| `KnowledgeMap`        | `components/learn/KnowledgeMap.tsx`     | SVG circles per topic coloured by mastery %. Clickable. |
| `ReadinessMeter`      | `components/analytics/ReadinessMeter.tsx` | Radial gauge 0–100%. Shows cutoff reference line. |
| `ClearingProbability` | `components/analytics/ClearingProb.tsx` | Large % + 8-week sparkline. Pro gate. |
| `PodFeedItem`         | `components/pods/PodFeedItem.tsx`       | Activity item: avatar + action + timestamp. Variants per activity type. |
| `BattleRoom`          | `components/battle/BattleRoom.tsx`      | Split-screen, SSE-driven, live score bar. Uses `useBattleStream` hook. |
| `DoubtThread`         | `components/community/DoubtThread.tsx`  | AI answer card + human answers + vote buttons. |
| `UploadWizard`        | `components/creator/UploadWizard.tsx`   | 3-step: choose type → upload → review questions with polling. |
| `QuestionReviewCard`  | `components/creator/ReviewCard.tsx`     | Flagged Q + similar match side-by-side. Approve/Reject/Edit. |
| `DistrictCutoffChart` | `components/analytics/CutoffChart.tsx` | Recharts LineChart. Historical + predicted cutoff. |
| `MockTestCatalog`     | `components/tests/MockCatalog.tsx`      | Product cards. Qubit price OR INR price. Purchase state. |
| `TNPSCAlertBanner`    | `components/alerts/TNPSCBanner.tsx`     | Dismissible banner. Urgent = red border. |
| `StudyPlanCalendar`   | `components/plan/StudyPlanCalendar.tsx` | Weekly grid. Task cards with type colour. Completion toggle. |
| `VetriVeeranCard`     | `components/results/VetriVeeranCard.tsx`| Clearer profile: avatar, badge, exam, district, testimonial. |
| `ShareCardPreview`    | `components/social/ShareCard.tsx`       | Achievement card preview. WhatsApp share button. |

---

### 8.4 Key Page Snippets

**Battle SSE hook:**
```typescript
// qubra-web/hooks/useBattleStream.ts
import { useEffect, useState } from 'react'
import type { BattleEvent }    from '@qubra/types'

export function useBattleStream(sessionId: string) {
  const [state, setState] = useState<any>(null)

  useEffect(() => {
    const es = new EventSource(
      `${process.env.NEXT_PUBLIC_API_URL}/api/battle/${sessionId}/stream`,
      { withCredentials: true }
    )
    es.onmessage = (e) => {
      if (e.data.startsWith(':')) return  // heartbeat
      const event: BattleEvent = JSON.parse(e.data)
      setState((prev: any) => applyBattleEvent(prev, event))
    }
    es.onerror = () => es.close()
    return () => es.close()
  }, [sessionId])

  return state
}
```

**Flash challenge page (key flow):**
```tsx
// qubra-web/app/test/flash/page.tsx
'use client'
import { useState, useEffect, useRef } from 'react'

type Phase = 'loading' | 'ready' | 'live' | 'done'

export default function FlashPage() {
  const [phase, setPhase]       = useState<Phase>('loading')
  const [questions, setQs]      = useState<any[]>([])
  const [currentIdx, setIdx]    = useState(0)
  const [answers, setAnswers]   = useState<Record<string, string>>({})
  const [timeLeft, setTimeLeft] = useState(300)   // 5 minutes
  const startRef                = useRef(0)

  useEffect(() => {
    fetch('/api/flash/today', { credentials: 'include' })
      .then(r => r.json())
      .then(d => setPhase(d.attempt ? 'done' : 'ready'))
  }, [])

  const start = async () => {
    const d = await fetch('/api/flash/start', {
      method: 'POST', credentials: 'include'
    }).then(r => r.json())
    setQs(d.questions)
    startRef.current = Date.now()
    setPhase('live')
  }

  const answer = (selected: string) => {
    const qId = questions[currentIdx].id
    const next = { ...answers, [qId]: selected }
    setAnswers(next)

    if (currentIdx < questions.length - 1) {
      setIdx(i => i + 1)
    } else {
      // Submit
      fetch('/api/flash/submit', {
        method:      'POST',
        credentials: 'include',
        headers:     { 'Content-Type': 'application/json' },
        body:        JSON.stringify({
          answers: next,
          timeTakenMs: Date.now() - startRef.current
        })
      }).then(r => r.json()).then(() => setPhase('done'))
    }
  }

  // Render based on phase: ready → large CTA, live → question + timer, done → score + share
}
```

---

## 9. Key Systems

### 9.1 Qubit Earning Events — Complete Reference

| Reason | Qubits | Triggered by |
|--------|--------|---|
| `DAILY_LOGIN` | +5 | `qubra_streak` worker on DailySession create |
| `FLASH_COMPLETE` | +10 | `qubra_flash` on FlashChallengeAttempt submit |
| `FLASH_PERFECT` | +25 | `qubra_flash` when `isPerfect = true` |
| `STREAK_BONUS_7D` | +50 | `qubra_streak` when streak hits 7, 14, 21, 30... |
| `TEST_COMPLETE` | +25 | `qubra_analytics` on TestAttempt finalize |
| `TEST_TOPRANKER` | +100 | `qubra_leaderboard` on weekly top-10 |
| `BATTLE_WIN` | +25 | `qubra_battle` on BattleSession resolve |
| `BATTLE_PARTICIPATE` | +5 | `qubra_battle` on both players |
| `COMMUNITY_ANSWER` | +30 | `qubra_achievements` on `DoubtAnswer.isAccepted` |
| `REFERRAL_DIRECT` | +50 | `qubra_referral` on referred user's first test |
| `QUESTION_USAGE` | +2 | `qubra_payment` monthly batch per test-use of creator's Q |
| `INR_CONVERT` | variable | `POST /api/qubits/convert` |

**Spending:**

| Reason | Qubits | Triggered by |
|--------|--------|---|
| `MOCK_TEST_PURCHASE` | -50 to -200 | `POST /api/mock/purchase` |
| `MATERIAL_PURCHASE` | -150 to -500 | `POST /api/marketplace/purchase` |
| `STREAK_SHIELD_PURCHASE` | -30 | `POST /api/streak/purchase-shield` |
| `DOUBT_SESSION` | -20 | `POST /api/ai/doubt` (over 5 free/day) |

---

### 9.2 Battle Mode — Full SSE Flow

```
Student A clicks "Challenge"
  → POST /api/battle/challenge/:userBId
  → Creates BattleSession (PENDING)
  → Push notification to User B

User B taps notification → Opens battle page
  → POST /api/battle/:id/accept
  → Status → ACTIVE
  → Both players' SSE streams fire BATTLE_STARTED event
  → Both frontends start showing Question 1

Either player answers
  → POST /api/battle/:id/answer
  → Enqueues: qubra_battle:process_answer
  → Worker grades answer, updates score
  → redis.publish(`battle:${id}`, JSON.stringify(event))
  → Both SSE streams fire ANSWER_SUBMITTED event
  → Frontends update score display in real-time

After Q15 answered by both
  → Worker fires BATTLE_ENDED event
  → Winner gets 25 Qubits, loser gets 5 Qubits
  → BattleSession.status = COMPLETED
  → Pod feed entry created for both players
```

**SSE endpoint (qubra-api):**
```typescript
// qubra-api/src/routes/battle.router.ts
router.get('/:id/stream', auth, async (req, res) => {
  res.setHeader('Content-Type',  'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection',    'keep-alive')
  res.setHeader('X-Accel-Buffering', 'no')  // disable Nginx buffering
  res.flushHeaders()

  const sub = connection.duplicate()
  await sub.subscribe(`battle:${req.params.id}`)

  sub.on('message', (_channel, message) => {
    res.write(`data: ${message}\n\n`)
  })

  // Keepalive heartbeat — prevents proxy timeouts
  const hb = setInterval(() => res.write(': heartbeat\n\n'), 15_000)

  req.on('close', () => {
    clearInterval(hb)
    sub.unsubscribe()
    sub.quit()
  })
})
```

---

### 9.3 Clearing Probability Calculator

```typescript
// qubra-api/src/lib/predictor.ts — pure math, no AI needed
export function calculateClearingProbability(data: {
  recentScores:      number[]   // last 5 mock test scores
  historicalCutoffs: number[]   // last 5 years' cutoffs for district + category
  revisionRate:      number     // 0.0–1.0
  daysRemaining:     number
  totalMarks:        number
}): number {
  const { recentScores, historicalCutoffs, revisionRate, daysRemaining, totalMarks } = data

  const avgCutoff  = historicalCutoffs.reduce((a, b) => a + b, 0) / historicalCutoffs.length
  const cutoffPct  = avgCutoff / totalMarks

  const avgScore   = recentScores.reduce((a, b) => a + b, 0) / recentScores.length
  const scorePct   = avgScore / totalMarks

  // Improvement trajectory (slope of recent scores normalised)
  const slope = recentScores.length > 1
    ? (recentScores[recentScores.length - 1] - recentScores[0]) / totalMarks / recentScores.length
    : 0

  const timeFactor = Math.min(daysRemaining / 180, 1)

  // Weighted z-score for logistic function
  const z =
    0.45 * (scorePct - cutoffPct) +   // how far above/below cutoff?
    0.25 * (slope * 10)             +  // improving trajectory?
    0.20 * revisionRate             +  // doing revisions consistently?
    0.10 * timeFactor                  // time remaining helps

  // P = 1 / (1 + e^(-z*5)), scaled 0–100
  return Math.round((1 / (1 + Math.exp(-z * 5))) * 100)
}
```

---

### 9.4 Flash Leaderboard — Redis Key Format

```
leaderboard:flash:{YYYYMMDD}:{district}     // district-specific
leaderboard:flash:{YYYYMMDD}:all            // global

Score = (correctCount * 1_000_000) + (1_000_000 - timeTakenMs)
  → Same correct count: faster time wins
  → Guarantees unique ordering

TTL: 172_800 seconds (48 hours)
Sync to PostgreSQL: weekly snapshot via leaderboard worker
```

---

## 10. Environment Variables

Create a single `.env` file at the monorepo root. All packages load it via `dotenv`.

```env
# ── DATABASE ────────────────────────────────────────────────────────────────
DATABASE_URL="postgresql://qubra_user:password@localhost:5432/qubra"
REDIS_URL="redis://localhost:6379"

# ── AUTH ─────────────────────────────────────────────────────────────────────
JWT_SECRET="minimum-64-characters-random-string-here"
JWT_EXPIRES_IN="7d"
NEXTAUTH_SECRET="another-random-string"
NEXTAUTH_URL="https://qubra.in"
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# ── PAYMENTS ─────────────────────────────────────────────────────────────────
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
RAZORPAY_X_KEY_ID=           # Razorpay X for automated creator payouts
RAZORPAY_X_KEY_SECRET=
NEXT_PUBLIC_RAZORPAY_KEY=    # same as KEY_ID, safe for client

# ── CLOUDINARY ───────────────────────────────────────────────────────────────
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLOUDINARY_SIGNED_URL_EXPIRY=900   # 15 minutes

# ── AI — PRIMARY (Google AI Studio free key) ──────────────────────────────────
GEMINI_API_KEY=

# ── AI — FALLBACK (openrouter.ai free account) ───────────────────────────────
OPENROUTER_API_KEY=

# ── AI — PREMIUM FALLBACK (Anthropic, minimal usage) ─────────────────────────
ANTHROPIC_API_KEY=

# ── OCR (Google Cloud Vision — 1,000 free units/month) ───────────────────────
GOOGLE_CLOUD_VISION_KEY=     # JSON key as base64 string

# ── NOTIFICATIONS ─────────────────────────────────────────────────────────────
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_FROM=           # SMS number
TWILIO_WHATSAPP_FROM="whatsapp:+14155238886"
FCM_SERVER_KEY=              # Firebase Cloud Messaging
APNS_KEY_ID=                 # Apple Push (iOS Capacitor)
APNS_TEAM_ID=
APNS_P8_KEY=                 # base64-encoded .p8 file

# ── EMAIL ─────────────────────────────────────────────────────────────────────
AWS_SES_REGION="ap-south-1"
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
EMAIL_FROM="noreply@qubra.in"

# ── QUBIT ECONOMY ─────────────────────────────────────────────────────────────
QUBIT_TO_PAISE_RATE=10            # 100 Qubits = ₹10 = 1000 paise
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

# ── PLATFORM CONFIG ───────────────────────────────────────────────────────────
CREATOR_REVENUE_SHARE=70          # 70% creator, 30% platform
CREATOR_MIN_WITHDRAWAL_PAISE=50000
QUESTION_SIM_REJECT=0.95          # auto-reject if similarity above this
QUESTION_SIM_REVIEW=0.75          # flag for creator review if above this
AI_QUALITY_AUTO_APPROVE=80
AI_QUALITY_RETURN=60

# ── NEXT.JS PUBLIC ────────────────────────────────────────────────────────────
NEXT_PUBLIC_APP_NAME="Qubra"
NEXT_PUBLIC_APP_URL="https://qubra.in"
NEXT_PUBLIC_API_URL="https://api.qubra.in"
NEXT_PUBLIC_IS_MOBILE="false"

# ── FEATURE FLAGS ─────────────────────────────────────────────────────────────
ENABLE_BATTLE_MODE="true"
ENABLE_LIVE_SESSIONS="false"      # ship later
ENABLE_PARENT_DASHBOARD="false"   # ship later
ENABLE_VOICE_MODE="false"         # ship later
```

---

### Third-Party Account Setup Priority

**Create immediately (free, needed for local dev):**
- [Google AI Studio](https://aistudio.google.com) → `GEMINI_API_KEY`
- [OpenRouter.ai](https://openrouter.ai) → `OPENROUTER_API_KEY`
- [Google Cloud Console](https://console.cloud.google.com) → enable Vision API → `GOOGLE_CLOUD_VISION_KEY`
- [Firebase Console](https://console.firebase.google.com) → FCM → `FCM_SERVER_KEY`
- [Razorpay](https://razorpay.com) → test mode → key + secret + webhook secret
- [Cloudinary](https://cloudinary.com) → free plan
- [Twilio](https://twilio.com) → trial account

**Upgrade before going live:**
- Razorpay → production + **Razorpay X** (required for automated creator payouts)
- AWS SES → verify domain `qubra.in` + exit sandbox
- Twilio → production WhatsApp number (apply via Twilio console)
- [Anthropic](https://console.anthropic.com) → add credits ($10 goes a long way on Haiku)

---

## 11. Build Order

Follow this exactly. Each item depends on the previous ones being done.

```
Step  1  — Workspace setup (turbo, pnpm-workspace, packages/ dirs)
Step  2  — Remove dead code (/internal, scratch files)
Step  3  — Move Prisma to @qubra/db, update imports in api and web
Step  4  — Add all new models to schema.prisma
Step  5  — Run migration (with manual pgvector SQL patch)
Step  6  — Create @qubra/types, @qubra/ai (router + prompts), @qubra/workers (queues)
Step  7  — Seed data (districts, exams, cutoffs, mock test products, achievements)
Step  8  — Qubit worker (transactQubits) — test with unit test before moving on
Step  9  — Qubit API routes (/api/qubits/*) + wallet page update
Step 10  — Admin layout.tsx (role guard) + all admin pages wired to real data
Step 11  — Mock test catalogue (seed products, purchase flow, start/submit/result)
Step 12  — Creator pipeline: Excel upload → xlsx parse → dedup → AI quality → PDF gen
Step 13  — Flash challenge: current affairs worker → build worker → flash test UI → leaderboard
Step 14  — Study pods (CRUD + activity feed)
Step 15  — Community doubt forum (post → AI instant answer → human answers → vote)
Step 16  — Battle mode (SSE stream + battle worker + battle room UI)
Step 17  — District intelligence (seed cutoff data + cutoff chart + clearing probability)
Step 18  — TNPSC alerts scraper + push notifications
Step 19  — AI study plan (generate → calendar UI + Sunday reschedule cron)
Step 20  — Vetri Veeran (submit → admin verify → badge + share card)
Step 21  — Achievements system + share card generator
Step 22  — Parent dashboard (feature-flagged OFF, build but don't expose)
Step 23  — PWA optimisation + low-bandwidth mode
Step 24  — Security audit (remove debug routes, test idempotency, verify DRM)
Step 25  — VPS deploy + PM2 + Nginx + SSL
```

---

## 12. Deployment

### `ecosystem.config.js` (PM2)

```javascript
module.exports = {
  apps: [
    {
      name:      'qubra-web',
      cwd:       './qubra-web',
      script:    'node_modules/.bin/next',
      args:      'start -p 3000',
      env:       { NODE_ENV: 'production' }
    },
    {
      name:      'qubra-api',
      cwd:       './qubra-api',
      script:    'dist/server.js',
      instances: 2,
      exec_mode: 'cluster',
      env:       { NODE_ENV: 'production', PORT: '4000' }
    },
    {
      name:   'qubra-workers',
      cwd:    './qubra-api',
      script: 'dist/workers.js',   // separate entrypoint: starts all workers + crons
      instances: 1,
      env:    { NODE_ENV: 'production' }
    }
  ]
}
```

### Nginx config

```nginx
server {
    listen 443 ssl;
    server_name qubra.in www.qubra.in;
    # certbot --nginx -d qubra.in -d www.qubra.in

    location / {
        proxy_pass         http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header   Upgrade $http_upgrade;
        proxy_set_header   Connection 'upgrade';
        proxy_set_header   Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

server {
    listen 443 ssl;
    server_name api.qubra.in;

    location / {
        proxy_pass         http://localhost:4000;
        proxy_set_header   Host $host;
        proxy_set_header   X-Real-IP $remote_addr;

        # Critical for SSE (battle mode + flash leaderboard stream)
        proxy_buffering    off;
        proxy_cache        off;
        proxy_read_timeout 3600s;  # keep SSE connections alive
    }
}
```

### Deploy commands

```bash
# Initial deploy
git clone https://github.com/yourorg/qubra.git /opt/qubra
cd /opt/qubra
cp .env.example .env     # fill all values
pnpm install
pnpm db:generate
pnpm db:migrate:prod
pnpm db:seed
pnpm build
pm2 start ecosystem.config.js
pm2 save
pm2 startup

# SSL
certbot --nginx -d qubra.in -d www.qubra.in -d api.qubra.in

# Update deploy (subsequent releases)
git pull origin main
pnpm install
pnpm db:generate
pnpm db:migrate:prod
pnpm build
pm2 reload all
```

---

*Qubra Developer Guide — கற்று. சாதி. வெல்லு.*