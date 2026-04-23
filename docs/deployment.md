# Deployment Guide

## 1) Supabase
1. Create a Supabase project.
2. Run migration: supabase/migrations/202604220001_init_ranko.sql.
3. Enable SMTP in your auth stack (or keep custom SMTP OTP from API env).
4. Configure RLS policies as needed for client-side direct reads. Service role is used by API routes.

## 2) API (apps/api) on Vercel
1. Create a Vercel project targeting apps/api.
2. Add all environment variables from .env.example.
3. Set build command: npm run build --workspace apps/api.
4. Set output: Next.js default.
5. (Optional) Run queue worker separately on a low-cost VM/container: npm run worker --workspace apps/api.

## 3) Web/Admin (apps/web) on Vercel
1. Create a second Vercel project targeting apps/web.
2. Set NEXT_PUBLIC_API_BASE_URL to the API deployment URL.
3. Build command: npm run build --workspace apps/web.

## 4) Mobile (apps/mobile)
1. Configure API base URL in ApiClient for production.
2. Run flutter pub get.
3. Build release for Android/iOS/web.

## 5) Infra (Local/Free-Tier)
- Use docs/docker-compose.local.yml for local Redis, RabbitMQ, Elasticsearch.
- For hosted free tiers, replace URLs in env variables.

## 6) Payment and Media
- Razorpay: configure key id, secret, webhook secret.
- Cloudinary: use authenticated delivery and signed URLs.
- Ensure webhook endpoint points to /api/payments/webhook.
