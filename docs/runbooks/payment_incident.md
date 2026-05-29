# Runbook: Payment Webhook Incident

## Detection
- **Alerts:** "Payment Webhook 500s", "Unreconciled Transactions Spike".
- **Monitoring:** Users complaining they paid but didn't get access.

## Diagnosis
1. Check the PhonePe/Razorpay provider dashboard to see if the payment actually succeeded.
2. Check `wallet_transactions` table for the specific `transaction_id`.
3. Check Sentry for errors in `/api/webhooks/phonepe/route.ts`.

## Mitigation
- If the webhook is failing due to DB locks, the provider will retry automatically. Do not manually hit the webhook endpoint unless you have the exact signature.

## Recovery
- Manually reconcile the user: Update the `purchases` table to `COMPLETED` and grant access via the Admin console or `psql`.

## Verification
- User confirms access.
