# Analytics Architecture (CQRS Offload)

**Date:** May 29, 2026
**Target:** Eliminate OLTP load from analytics processing.

## Current Problem (Phase 7 Bottleneck)
When a user submits a test, the API performs synchronous writes to `concept_mastery`, `user_topic_stats`, and `leaderboards`. At 10,000 concurrent submissions, these synchronous writes hold open database connections and transaction locks, causing deadlocks. Furthermore, recommendation engines join massive tables directly on the primary OLTP instance.

## Proposed Architecture: CQRS + Event-Driven Pipeline

We will implement the **Command Query Responsibility Segregation (CQRS)** pattern.

### 1. Command Phase (Write)
- The API (`testService.server.ts`) will **only** write the raw test submission to `test_attempts` and `test_attempt_answers`.
- The transaction commits immediately.
- The API uses the new `eventBus.ts` to emit a Redis Pub/Sub message: `analytics.test_submitted`.
- The Node.js event loop is freed in < 15ms.

### 2. Event Consumption (Pipeline)
- A dedicated **Analytics Worker** (running independently from the main API) subscribes to the `analytics.*` Redis channels.
- When it receives `analytics.test_submitted`, it calculates the `mastery_score`, updates the `leaderboard`, and determines the next `SM-2` intervals.
- The worker executes these heavy updates in the background, utilizing batching where possible to optimize DB throughput.

### 3. Query Phase (Read Models)
- The backend stores aggregated results in **Read Models** (Materialized Views and separate denormalized tables like `ConceptMastery`).
- When the frontend requests analytics, the API fetches from these denormalized Read Models (via the Read-Replica DB), ensuring response times under < 50ms without hitting the primary transactional DB.

## Benefits for 10K Users
- **Zero Write Locking:** Submitting tests is incredibly fast.
- **Resilience:** If the analytics worker crashes, users can still take tests. The events can be replayed from a durable queue (if migrated from Redis Pub/Sub to Kafka/BullMQ).
- **Scalability:** We can horizontally scale the Analytics Workers independently from the API servers.
