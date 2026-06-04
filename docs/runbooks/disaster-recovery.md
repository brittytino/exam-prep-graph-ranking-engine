# Qubra Disaster Recovery Playbook

This document outlines the standard operating procedures for catastrophic failures, data loss, and severe service degradation.

## 1. Database Restoration

### RPO & RTO
- **RPO (Recovery Point Objective):** 5 minutes (via WAL archiving).
- **RTO (Recovery Time Objective):** 30 minutes (time to spin up and restore full snapshot).

### Restoration Steps (PostgreSQL)
1. Identify the point-in-time for restoration.
2. Spin up a new RDS/PostgreSQL instance from the latest automated snapshot.
3. Apply WAL logs up to the targeted point-in-time.
4. Verify data integrity (especially `ledger_entries` and `wallets`).
5. Update `DATABASE_URL` in the environment to point to the new instance.
6. Restart all API instances.

## 2. Redis Cache & Rate Limiting Failure

If the Redis cluster fails:
1. Promote the read replica to primary.
2. If total data loss occurs, start a fresh Redis instance.
3. Update `REDIS_URL`.
4. *Impact:* Users will be logged out (sessions revoked cache lost), and rate limiting will reset. Double-entry ledger prevents actual financial loss.

## 3. Worker Queue (RabbitMQ / BullMQ) Failure

If the message broker fails:
1. All pending async tasks (emails, report generation) will fail to enqueue.
2. The API is designed to fail gracefully.
3. Restart the broker.
4. Re-run daily sync jobs if necessary.

## 4. Application Rollback

If a bad deployment takes down the API:
1. Revert the commit in `main`.
2. The GitHub Actions CI/CD pipeline will automatically build and deploy the previous stable image.
3. Monitor `/metrics` to ensure Error Rates drop.
