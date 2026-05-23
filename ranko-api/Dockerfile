# ═══════════════════════════════════════════════════
#  ranko-api Dockerfile — Optimized Multi-stage Build
# ═══════════════════════════════════════════════════

# Stage 1: Dependencies
FROM node:20.19-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci --ignore-scripts

# Stage 2: Builder
FROM node:20.19-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production
ENV SKIP_ENV_VALIDATION=1
RUN npx prisma generate
RUN npm run build

# Stage 3: Runner
FROM node:20.19-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN apk add --no-cache libc6-compat dumb-init wget

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copy standalone output (Next.js standalone includes its own node_modules)
COPY --chown=nextjs:nodejs --from=builder /app/.next/standalone ./
COPY --chown=nextjs:nodejs --from=builder /app/.next/static ./.next/static
COPY --chown=nextjs:nodejs --from=builder /app/public ./public

# Copy source files needed for migrations/workers (tsx-based)
COPY --chown=nextjs:nodejs --from=builder /app/src ./src
COPY --chown=nextjs:nodejs --from=builder /app/database ./database
COPY --chown=nextjs:nodejs --from=builder /app/prisma ./prisma
COPY --chown=nextjs:nodejs --from=builder /app/package.json ./package.json
# Also copy node_modules for non-standalone scripts (migrations)
COPY --chown=nextjs:nodejs --from=deps /app/node_modules ./node_modules

COPY --chown=nextjs:nodejs --from=builder /app/docker-entrypoint.prod.sh ./docker-entrypoint.prod.sh

USER nextjs
EXPOSE 3001
ENV PORT=3001
ENV HOSTNAME="0.0.0.0"
ENTRYPOINT ["dumb-init", "--"]
CMD ["sh", "./docker-entrypoint.prod.sh"]
