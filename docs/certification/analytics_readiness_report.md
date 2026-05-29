# Analytics Readiness Certification Report

**Date:** May 29, 2026
**Target Subsystems:** Concept Mastery, Revision Queue, Recommendations, Leaderboards

## Subsystem Audit

### 1. Concept Mastery
- **Query Profile:** Heavy `UPSERT` volume during test submission. Heavy `SELECT` during dashboard loading.
- **Index Status:** Phase 6 successfully deployed `@@index([userId, topicId])` and `@@index([userId, masteryScore])`.
- **Verdict:** Certified Safe. Indexing prevents sequential table scans for individual student views.

### 2. Revision Queue (SM-2)
- **Query Profile:** Nightly BullMQ batch processing selects millions of rows where `nextReviewAt < NOW()`.
- **Index Status:** `@@index([userId, nextReviewAt])` deployed in Phase 6.
- **Verdict:** Certified Safe. The worker will efficiently pull due reviews without locking the entire table.

### 3. Recommendations Engine
- **Query Profile:** Relies on real-time queries across `ConceptMastery`, `MaterialRatings`, and `ActivityLogs`.
- **Risks Identified:** The recommendation engine executes complex `JOIN`s on the primary OLTP (transactional) database. 
- **Verdict:** **High Risk.** Safe for 2,500 users, but computing real-time personalized recommendations directly on the primary DB will crash PostgreSQL at 10,000+ users.

### 4. Leaderboard Queries
- **Query Profile:** Fast `ZREVRANGE` against Redis.
- **Risks Identified:** The SQL fallback query (used if Redis is wiped) performs a massive `GROUP BY` and `SUM` across all `test_attempt_answers`. This query takes >5 seconds on a populated DB.
- **Verdict:** Safe as long as Redis remains healthy. If Redis fails during peak load, the SQL fallback will immediately trigger Connection Pool exhaustion.

## Certification Verdict
Analytics pipelines are **certified safe for the 2,500-user Closed Beta**. 
**Public Launch Blocker:** Before 10,000 users, all heavy analytical aggregations (Recommendations and aggregate statistics) must be offloaded to a Read-Replica or a dedicated OLAP datastore (e.g., ClickHouse).
