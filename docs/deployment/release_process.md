# Qubra Release Process (Blue-Green)

## Pre-Deployment Checklist
- [ ] All unit and integration tests pass (`npm run test`).
- [ ] E2E Playwright tests pass against a staging clone.
- [ ] Database migrations have been reviewed for backwards compatibility. Note: Destructive migrations (e.g., dropping a column) MUST be done in a multi-step release to avoid breaking the `Blue` environment during the crossover.
- [ ] Docker image built and pushed to registry.

## Deployment Steps
1. **Provision Green:** Spin up the new version containers (`Green`).
2. **Health Check:** Ensure `Green` containers are reporting 200 OK on `/health`.
3. **Database Migrations:** Run `npx prisma migrate deploy`. (Ensure no destructive changes).
4. **Traffic Cutover:** Update load balancer to route 10% of traffic to `Green`.
5. **Monitor:** Watch Sentry and Grafana for 5 minutes.
6. **Full Cutover:** Route 100% of traffic to `Green`.
7. **Scale Down:** Deprovision `Blue` containers after 10 minutes of stability.

## Post-Deployment Validation
- Verify core flows: Login, Test Submission, Wallet Balance loading.
