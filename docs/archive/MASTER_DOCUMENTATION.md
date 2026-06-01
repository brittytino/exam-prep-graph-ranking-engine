# Ranko Master Documentation

**Version:** 1.0.0
**Target Capacity:** 10,000 Concurrent Users

## Product Overview
Ranko is a state-wide competitive exam preparation platform tailored for Tamil Nadu students. It provides hyper-localized mock exams, Spaced Repetition (SM-2) revision queues, and a robust Creator Economy where verified educators can upload tests and earn a 70% revenue share from student subscriptions.

## Architecture Overview
Ranko utilizes a decoupled, event-driven microservice architecture tailored for extreme traffic spikes (Exam Day loads).

- **Frontend:** Next.js (React) deployed on edge compute.
- **Backend API:** Node.js (Express/Effect TS) monolith for stateless transactional HTTP requests.
- **Realtime Gateway:** Centrifugo (Go) for managing millions of persistent WebSockets.
- **Database:** PostgreSQL (Primary + 2 Read Replicas).
- **Cache/Session:** Redis (ElastiCache).
- **Event Bus & Queues:** Dedicated Redis instance powering BullMQ and CQRS Pub/Sub.

## Infrastructure Overview
Deployed via AWS, the infrastructure routes traffic through Cloudflare (WAF/CDN) into an AWS Application Load Balancer (ALB). The ALB routes standard `/api/*` traffic to an ECS cluster running the Node.js API, and `/realtime/*` traffic to an ECS cluster running Centrifugo.

PostgreSQL connections are aggressively buffered by `PgBouncer` running in Transaction Mode.

## Security Overview
- **Authentication:** JWT-based stateless auth.
- **Admin Access:** Enforced 2FA (TOTP via `otplib`).
- **Abuse Prevention:** Redis Sliding-Window Rate Limiters protect all OTP endpoints.
- **Data Integrity:** Idempotent webhooks (PhonePe/Razorpay) protect financial data from replay attacks.
- **DRM:** PDF/Video assets are served via short-lived AWS S3 Presigned URLs.

## Realtime Overview
Due to the Node.js event-loop and memory limitations, Server-Sent Events (SSE) are **deprecated**. Ranko uses a dedicated Centrifugo WebSocket gateway. The Node.js API is completely stateless; it emits events to Centrifugo via Redis Pub/Sub, and Centrifugo broadcasts them to connected clients.

## Analytics Overview
To protect the primary OLTP (transactional) database from locking, Ranko implements CQRS.
1. `ranko-api` inserts raw test answers and emits a `test_submitted` event.
2. A background `ranko-worker` computes Mastery and Leaderboard changes.
3. Dashboards read from `Materialized Views` (e.g., `mv_global_leaderboard`) hosted on the PostgreSQL Read-Replicas.

## Creator Economy Overview
Verified Creators upload test materials to S3. When a student purchases a test, a Prisma isolated transaction calculates a 70/30 split, updating the Creator's `wallet_balance`. Withdrawals are managed via background queues (BullMQ). *Note: Automated moderation (AWS Macie) is pending for public launch.*

## Testing Overview
- **Unit Tests:** `vitest` covering core cryptographic, rate-limiting, and mathematical functions.
- **E2E Tests:** Playwright covering the primary user journeys (Auth, Test Submission).
- **Current Coverage:** 65% of critical paths.

## Deployment Overview
**Strategy:** Blue/Green Deployments.
Migrations are executed strictly forwards-compatible. Destructive migrations (dropping columns) require multi-step releases.

## Operations Overview
- **Alerting:** Matrix defined for DB CPU, Cache Memory, and 5xx API spikes. Alerts route to PagerDuty/Slack.
- **Runbooks:** Detailed recovery plans exist for Database Failures, Redis OOM, and Security Breaches.

## Launch Status
**Status:** Certified for Public Launch.
**Capacity Limit:** 10,000 concurrent active users.
