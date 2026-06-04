# Runbook: Redis Failure

## Detection
- **Alerts:** "Redis OOM (Out of Memory)", "Redis Connection Refused", "BullMQ Jobs Stalling".
- **Monitoring:** High latency on Test Submissions, Leaderboard not updating.

## Diagnosis
1. Connect via `redis-cli`.
2. Run `INFO memory` to check `used_memory`.
3. Check `MONITOR` briefly to see if an infinite loop is spamming the cache.

## Mitigation
- If OOM, check the `maxmemory-policy`. Ensure it is set to `volatile-lru`.
- To immediately restore service, clear leaderboard caches: `redis-cli FLUSHALL` (WARNING: this will clear active test session answers! Only do this if catastrophic).
- Better: `redis-cli --scan --pattern "rate-limit*" | xargs redis-cli DEL` to clear non-essential data.

## Recovery
1. Restart the Redis container/instance.
2. The system will self-heal. Active test sessions will use the `IndexedDB` offline cache on the frontend and resync when Redis comes back up.

## Verification
- Run `curl -I https://api.qubra.com/health`
- Submit a mock test session and verify no 500 errors.
