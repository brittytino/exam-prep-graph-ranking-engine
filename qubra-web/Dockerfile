# ═══════════════════════════════════════════════════
#  qubra-web Dockerfile — Optimized Multi-stage Build
# ═══════════════════════════════════════════════════

# Stage 1: Dependencies
FROM node:20.19-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package.json package-lock.json* ./
COPY packages ./packages
COPY qubra-api/package.json ./qubra-api/
COPY qubra-web/package.json ./qubra-web/
RUN npm ci --ignore-scripts

# Stage 2: Builder
FROM node:20.19-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/packages ./packages
COPY --from=deps /app/qubra-api ./qubra-api
COPY --from=deps /app/qubra-web ./qubra-web
COPY . .

# Build shared package first
WORKDIR /app/packages/shared
RUN npm run build

# Build Web
WORKDIR /app/qubra-web
# Build-time public env vars (baked into client bundle)
ARG NEXT_PUBLIC_API_URL=http://localhost:3001
ARG NEXT_PUBLIC_RAZORPAY_KEY_ID=
ARG INTERNAL_API_URL=http://qubra-api:3001

ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_RAZORPAY_KEY_ID=$NEXT_PUBLIC_RAZORPAY_KEY_ID
ENV INTERNAL_API_URL=$INTERNAL_API_URL
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

RUN npm run build

# Stage 3: Runner
FROM node:20.19-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN apk add --no-cache libc6-compat dumb-init wget
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

COPY --chown=nextjs:nodejs --from=builder /app/qubra-web/.next/standalone ./
COPY --chown=nextjs:nodejs --from=builder /app/qubra-web/.next/static ./qubra-web/.next/static
COPY --chown=nextjs:nodejs --from=builder /app/qubra-web/public ./qubra-web/public

USER nextjs
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
WORKDIR /app/qubra-web
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "server.js"]
