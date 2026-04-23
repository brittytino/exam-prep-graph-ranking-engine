# Ranko (ranko.app) MVP

Production-ready MVP scaffold for a Tamil Nadu-focused exam preparation ecosystem with a data-driven architecture.

## Monorepo Layout
- apps/api: Next.js App Router backend (serverless API routes)
- apps/web: Next.js website + admin console
- apps/mobile: Flutter mobile-first client
- supabase/migrations: normalized relational schema
- docs: architecture and deployment docs

## Features Implemented
- Data-driven academic hierarchy: exams -> subjects -> topics.
- Structured learning with topic-mapped materials and PYQs.
- Dynamic testing engine with session generation, timer-ready flow, negative marking, percentile/rank.
- Deterministic daily engine: 5-question adaptive mini test + concept + streak.
- Creator economy: submission pipeline, moderation, publishing, earnings, withdrawals.
- Authentication: email OTP (SMTP) + Google token login.
- Payments: Razorpay order and webhook handling with Supabase-led ledgering.
- Media protection: signed Cloudinary URLs + watermark audit trail.
- Integrity: violation logging endpoints for screenshot/record/background incidents.
- Caching + performance: Redis dashboards, leaderboards, and rate limiting.
- Search: Elasticsearch multilingual content search.
- Async workloads: RabbitMQ event publishing + worker stub.
- Admin panel: dynamic controls for hierarchy, content, questions, pricing, creators, moderation.

## Quick Start
1. Copy .env.example values into your deployment environment.
2. Start infra locally (optional):
   - docker compose -f docs/docker-compose.local.yml up -d
3. Install dependencies:
   - npm install
4. Run backend and web:
   - npm run dev:api
   - npm run dev:web
5. Run Flutter app:
   - cd apps/mobile && flutter pub get && flutter run

## Notes
- APIs in apps/api are designed for Vercel serverless deployment.
- Supabase remains the source of truth for all transactional and analytics data.
- Queue workers should run as a separate process for heavy async operations.
