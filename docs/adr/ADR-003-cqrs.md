# ADR 003: Command Query Responsibility Segregation (CQRS)

## Context
At 2,500 concurrent users, the Node.js API struggles to synchronously insert test answers and update Leaderboard/Mastery statistics within the same HTTP request cycle, causing DB locks and 504 Timeouts.

## Decision
We adopted the CQRS pattern via an Event Bus (`eventBus.ts`). 
The API acts as the **Command** layer, writing raw transactions to PostgreSQL and emitting a `test_submitted` event to Redis Pub/Sub.
A background worker consumes this event and updates the **Query** Read Models (Materialized Views and Leaderboards).

## Tradeoffs
**Pros:** Extreme write-throughput scale. Unblocks the HTTP event loop instantly.
**Cons:** Eventual Consistency. Students might see their leaderboard score update 1-2 seconds *after* they submit a test, rather than instantly.

## Alternatives Rejected
- **Synchronous Transactions:** Fails at scale due to PostgreSQL connection exhaustion.
