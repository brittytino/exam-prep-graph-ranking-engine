# ADR 007: Background Jobs via BullMQ

## Context
Ranko must process millions of background jobs daily, specifically the Spaced Repetition (SM-2) interval calculations, delayed email triggers, and asynchronous Creator Payout processing. 

## Decision
We adopted **BullMQ**, backed by Redis, as our job queuing framework.

## Tradeoffs
**Pros:** Native TypeScript support. Fast, utilizing Redis Lua scripts. Built-in delayed jobs (critical for SM-2 "next review" triggers). Excellent UI for monitoring (`bull-board`).
**Cons:** Tightly coupled to Redis memory limits. If the queue length exceeds Redis RAM, the system crashes.

## Alternatives Rejected
- **AWS SQS:** Rejected. While SQS is infinitely scalable and doesn't suffer from RAM limits, it severely limits job scheduling (maximum delay is 15 minutes). Ranko's SM-2 algorithm requires scheduling jobs days or weeks into the future.
- **RabbitMQ:** Rejected to avoid introducing a third database/broker technology into the stack, keeping operational overhead low.
