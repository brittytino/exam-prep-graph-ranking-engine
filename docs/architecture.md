# Ranko MVP Architecture

## Principles
- System-driven behavior: all exam/product logic originates from data in Supabase.
- Serverless-first backend: all business APIs run as Next.js App Router route handlers.
- Modular engines: learning, testing, daily, creator economy, payments, analytics, integrity, and search are isolated by module.
- Free-tier first: Redis, RabbitMQ, and Elasticsearch can run on free/open-source tiers and be upgraded independently later.

## Runtime Components
- apps/api: Next.js backend (App Router APIs) deployable to Vercel.
- apps/web: Next.js public + admin interface.
- apps/mobile: Flutter app (Android/iOS/web compatible).
- Supabase: normalized PostgreSQL source of truth.
- Redis: dashboard caching, leaderboard aggregation, and rate limiting.
- RabbitMQ: async event pipeline for indexing, notifications, and heavy jobs.
- Elasticsearch: multilingual content search (Tamil + English).
- Cloudinary: media storage and signed delivery.
- Razorpay: payment provider; transactions and revenue ledgers persisted in Supabase.

## Core Data Graph
- exams -> subjects -> topics
- topics -> materials, questions
- users -> target exams, streaks, topic stats, test sessions/attempts
- creators -> submissions -> published materials -> earnings -> withdrawals
- transactions -> purchases/subscriptions -> entitlement checks

## Security and Integrity
- Email OTP + Google token login.
- HttpOnly session cookie for API auth.
- Role scopes: student, creator, admin.
- Signed material URLs with expiry.
- Watermark metadata per access request.
- Integrity violation logs for screenshot/record/background events.
