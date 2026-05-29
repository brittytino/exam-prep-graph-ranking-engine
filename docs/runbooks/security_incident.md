# Runbook: Security Incident

## Detection
- **Alerts:** "High volume of failed OTP attempts", "Unusual Admin logins from foreign IPs".
- **Monitoring:** Sentry reports 401/403 anomalies.

## Mitigation
1. Immediately lock down the API: Deploy WAF rules in Cloudflare to block offending IP subnets.
2. If an Admin account is compromised, run SQL to disable the account: `UPDATE users SET is_suspended = true WHERE email = 'hacked@admin.com';`
3. Rotate `JWT_SECRET` and restart the API to invalidate all active sessions.

## Recovery
- Require all users to log back in.
- Review `forensic_audit_log` to determine the blast radius of accessed materials or data.
