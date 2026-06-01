# ADR 006: Redis Topology Separation

## Context
Redis powers multiple distinct workloads in Ranko:
1. **Session & Security:** Caching OTPs, JWT invalidations, and Sliding-Window Rate Limits.
2. **Leaderboards:** Fast in-memory Sorted Sets (`ZADD`, `ZREVRANGE`).
3. **Event Bus & Queues:** Pub/Sub for CQRS and BullMQ job management.

## Decision
We adopted a **Multi-Instance Redis Topology**.
We will run two separate Redis clusters in production:
- **Redis A (Cache/Session/Leaderboard):** Configured with `maxmemory-policy allkeys-lru`. If memory fills, it drops old cache entries to protect active sessions.
- **Redis B (Queues/PubSub):** Configured with `maxmemory-policy noeviction`. If memory fills, it refuses new jobs rather than silently dropping pending payouts or background analytics tasks.

## Tradeoffs
**Pros:** Prevents catastrophic cascading failures. A sudden spike in background jobs cannot evict active user sessions.
**Cons:** Increased infrastructure cost and slight complexity in environment variable management (`REDIS_URL` vs `REDIS_QUEUE_URL`).

## Alternatives Rejected
- **Single Redis Instance:** Rejected. Evicting background jobs (data loss) or OOMing the container during a leaderboard spike (taking down Auth) is unacceptable at 10,000 concurrent scale.
