# Runbook: Worker Failure

## Detection
- **Alerts:** "Dead Letter Queue Spike", "Worker Process Restarting Continually".
- **Monitoring:** Emails not sending, Leaderboards stale, Revisions not calculating at midnight.

## Diagnosis
1. Check the Docker logs for the worker container: `docker logs qubra_worker_1 --tail 100`
2. Look for `OOMKilled` (Out of memory) or unhandled Promise rejections.

## Mitigation
- If it's a memory leak, restart the container to clear memory: `docker restart qubra_worker_1`.
- If a specific job is poison-pilling the worker, pause the queue via BullMQ dashboard or Redis CLI.

## Recovery
- BullMQ will automatically retry failed jobs based on the exponential backoff configuration in `queues.ts`.
- Manually trigger `calculate_revisions` if the midnight cron was missed by inserting a delayed job into Redis.

## Verification
- Observe logs for successful job completion lines (`"Completed job..."`).
