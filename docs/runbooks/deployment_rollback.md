# Runbook: Deployment Rollback

## Trigger
A rollback is triggered if the Post-Deploy Verification fails, or if Sentry reports a >10% spike in 5xx errors within 5 minutes of a deployment.

## Rollback Procedure (Blue-Green)
1. In the orchestration layer (e.g., AWS ECS, Docker Swarm), switch the router traffic back to the `Blue` (previous) instances.
2. If database migrations were applied and are backwards-incompatible:
   - This is a catastrophic failure scenario. You must restore the database from the pre-deployment snapshot.
   - Run: `aws rds restore-db-instance-from-db-snapshot ...`
3. Once traffic is routed to `Blue`, monitor metrics to ensure stability returns.
4. Escalate to the CTO with the post-mortem of the bad deployment.
