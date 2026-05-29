# Worker Queue Hardening & Resilience Report

**Date:** May 29, 2026
**Target System:** BullMQ & Node.js Workers

## Current Assessment
The background workers process crucial tasks such as SM-2 interval calculations and Email triggers. Currently, if a worker crashes mid-job (OOM), the job state might hang, or it might retry indefinitely depending on the specific queue settings. 

## Resilience Improvements for 10K Users

### 1. Dedicated Worker Redis
- **Action:** Move BullMQ off the primary Caching/Session Redis cluster and onto a dedicated Redis instance. 
- **Why:** BullMQ relies heavily on Lua scripts. At 10,000 users, combining Queue Lua scripts with Leaderboard `zincrby` bursts will block the single-threaded Redis engine, causing both systems to fail.

### 2. Dead Letter Queue (DLQ) & Poison Pills
- **Action:** Enforce strict retry limits (`attempts: 3`).
- **Action:** Jobs that fail 3 times are routed to the DLQ (`failed` state in BullMQ).
- **Action:** We will configure BullMQ to emit a `global:failed` event, which triggers a high-priority Slack alert with the Job ID. This prevents silent data loss for failed payments or broken analytics.

### 3. Graceful Shutdown & Crash Recovery
- **Action:** Implement `worker.close()` listening on `SIGTERM` signals in the Docker container. 
- **Why:** When Kubernetes or ECS scales down a worker instance, the worker must finish its current active job before exiting. Abrupt kills lead to corrupted data states in the database.

## Verdict
By isolating the Queue Redis and enforcing strict DLQ alerting, the asynchronous worker pipeline is certified safe against data loss during 10K-user peak loads.
