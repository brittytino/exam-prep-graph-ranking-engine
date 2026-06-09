# @qubra/api

Next.js App Router backend for Qubra.

## Module Map
- src/modules/academic: exam/subject/topic/material/question CRUD
- src/modules/auth: OTP + Google login
- src/modules/learning: syllabus-linked content bundle
- src/modules/tests: dynamic test generation and evaluation
- src/modules/daily-engine: deterministic daily session generation
- src/modules/analytics: dashboard and weak-topic analytics cache
- src/modules/creator-economy: creator submissions, moderation, earnings
- src/modules/media: signed material access and watermark tracking
- src/modules/integrity: anti-leak violation logging
- src/modules/payments: Razorpay orders + webhook processing
- src/modules/search: Elasticsearch indexing and retrieval
- src/modules/queue: RabbitMQ publish + worker stubs

## Local Dev
- npm run dev --workspace apps/api
- Health: /api/health
