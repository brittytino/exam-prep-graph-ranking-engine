# Runbook: Database Failure (PostgreSQL)

## Detection
- **Alerts:** "Postgres CPU > 90%", "Database Connection Pool Exhausted", "504 Gateway Timeout on API".
- **Monitoring:** Grafana dashboards will show active connections pegging at max (e.g., 100/100). Latency metrics will spike to >5000ms.

## Diagnosis
1. Connect to primary database via `psql`.
2. Run: `SELECT * FROM pg_stat_activity WHERE state = 'active' ORDER BY query_start ASC;`
3. Identify if the failure is caused by:
   - A single long-running query (e.g., missing index table scan).
   - A deadlock (two queries waiting on each other).
   - Too many idle connections from the Node.js pool.

## Mitigation
- **Kill bad query:** `SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE state = 'active' AND query ILIKE '%slow_query_here%';`
- **Restart Pooler:** Restart PgBouncer if connections are stuck in `idle in transaction`.
- **API Rate Limiting:** Manually block traffic at Cloudflare if a specific endpoint is causing the crash.

## Recovery
If the database instance has crashed entirely and won't restart:
1. Promote the read-replica to primary via the AWS RDS / GCP Cloud SQL console.
2. Update the `DATABASE_URL` environment variable across the cluster.
3. Restart all `ranko-api` and `ranko-worker` containers to flush old connections.

## Verification
- Run `curl -I https://api.ranko.com/health` to verify 200 OK.
- Monitor `pg_stat_activity` to ensure connections stabilize around 10-20.

## Escalation
If data corruption is detected or replication fails, escalate immediately to the Database Administrator and CTO. Do not attempt manual data repair without a snapshot.
