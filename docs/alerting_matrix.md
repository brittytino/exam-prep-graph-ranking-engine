# Ranko Alerting Matrix

| Alert Name | Metric / Condition | Threshold | Channel | Action / Runbook |
| :--- | :--- | :--- | :--- | :--- |
| **API Down** | `/health` endpoint HTTP 5xx or timeout | 2 consecutive failures in 1 min | PagerDuty, Slack (#alerts-critical) | Check ECS/Docker logs, check DB connection. |
| **DB High CPU** | PostgreSQL CPU Utilization | > 90% for 5 mins | Slack (#alerts-db) | Runbook: `database_failure.md` |
| **DB Connection Pool** | PgBouncer Active Connections | > 90% of max | Slack (#alerts-db) | Runbook: `database_failure.md` |
| **Redis Memory** | Redis Used Memory | > 85% of max | Slack (#alerts-cache) | Runbook: `redis_failure.md` |
| **Worker Down** | BullMQ Active Workers count | < 1 for 2 mins | Slack (#alerts-infra) | Runbook: `worker_failure.md` |
| **Payment Webhooks** | HTTP 5xx on `/api/webhooks/*` | > 5 failures in 10 mins | Slack (#alerts-payments) | Runbook: `payment_incident.md` |
| **High Latency** | P99 API Latency | > 2000ms for 5 mins | Slack (#alerts-perf) | Investigate Node.js event loop or slow queries. |
| **Security Anomalies**| OTP rate limit triggered | > 50 times in 10 mins | Slack (#alerts-security) | Runbook: `security_incident.md` |
