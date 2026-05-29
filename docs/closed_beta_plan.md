# Ranko Closed Beta Rollout Plan

## Objective
Safely launch the Ranko educational platform to a controlled subset of users to validate operational maturity, database load profiles, and core revenue flows before public release.

## Target Audience
- **Size:** 2,500 active users max.
- **Acquisition:** Invite-only access codes distributed to specific partner schools and high-intent waitlist signups.

## Capacity & Throttling Limits
- **Registration:** Hard-capped at 2,500 users via a Redis counter.
- **Rate Limits:** Strictly enforced via Redis sliding window (Auth: 3/10min, API: 100/min).
- **Concurrency:** Maximum 500 concurrent active test sessions to protect Node.js SSE memory limits.

## Monitoring Plan
- **Primary Metric:** PostgreSQL Connection Pool Depth (must remain < 80%).
- **Secondary Metric:** API Latency P95 (must remain < 250ms).
- **Tertiary Metric:** BullMQ queue depths (must clear within 60 seconds).

## Support & Feedback
- Intercom/Zendesk widget activated on the frontend.
- Dedicated `#beta-feedback` Slack channel piped directly from a feedback API endpoint.

## Rollback / Circuit Breaker Triggers
- **Abort if:** Critical vulnerability (e.g., wallet tampering) is discovered.
- **Pause invites if:** 5xx error rate exceeds 5% for more than 10 minutes.
- **Pause test engine if:** DB connections peg at 100% and deadlocks are observed.

## Success Criteria
1. 2,500 users registered and onboarded.
2. 0 database deadlocks or connection pool exhaustion events.
3. 0 successful payment spoofing or OTP brute-force attacks.
4. Leaderboard resolves nightly without OOMing Redis.

*Upon satisfying all Success Criteria for 14 consecutive days, the CTO will approve the Public Launch phase.*
