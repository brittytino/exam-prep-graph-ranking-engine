# Qubra V2 Migration — 5 Master Tasks

Here are the 5 major tasks that encompass the entire 25-step build order from `AgentFlow.md`. We will track our progress here as we complete each one.

- `[x]` **Task 1: Monorepo & Database Foundation**
  - `[x]` **Rename everything from "ranko" to "qubra" globally across the codebase and `.env`.**
  - `[x]` Finalize Turborepo & pnpm workspace configurations.
  - `[x]` Move Prisma to `@qubra/db`, update schema with new models (QubitLedger, FlashChallenge, StudyPod, etc.).
  - `[x]` Apply `pgvector` and Trigram index raw SQL migrations.
  - `[x]` Implement `@qubra/types` shared interfaces.
  - `[x]` Seed necessary database tables (Districts, Exams, Cutoffs).

- `[ ]` **Task 2: Core Infrastructure (AI & Workers)**
  - `[ ]` Implement `@qubra/ai` router (Gemini, OpenRouter, Anthropic) and prompts.
  - `[ ]` Build out all BullMQ workers in `@qubra/workers` (Qubit Ledger, OCR Pipeline, Dedup, Flash, Battle).
  - `[ ]` Setup Redis configurations and queue connections.
  - `[ ]` Register all background Cron Jobs.

- `[ ]` **Task 3: Backend API Routes & SSE**
  - `[ ]` Scaffold new API routes in `qubra-api` (Qubits, Flash, Mock, Pods, Community, Creator, District).
  - `[ ]` Implement real-time Server-Sent Events (SSE) for Battle Mode.
  - `[ ]` Connect API endpoints to trigger the new BullMQ background queues.

- `[x]` **Task 4: Frontend Dashboards (Admin & Student)**
  - `[x]` Build the role-guarded `/admin` layout and health pages.
  - `[x]` Build the Live Battle Room (`/test/battle`) and Flash Challenge UI (`/test/flash`).
  - `[x]` Implement the Student Wallet (`/user/wallet`) and Qubit tracking.
  - `[x]` Build the Community Doubt Forum (`/user/community`) and Study Pods (`/user/pods`).

- `[ ]` **Task 5: Creator Pipeline & Final Integration**
  - `[ ]` Build the Creator Studio 3-step question upload wizard (Excel/OCR).
  - `[ ]` Implement the manual review queue for AI-flagged questions.
  - `[ ]` Integrate third-party providers (Cloudinary, Twilio, Razorpay X, Push Notifications).
  - `[ ]` Final testing (Idempotency checks, AI edge cases) and PM2 deployment.
