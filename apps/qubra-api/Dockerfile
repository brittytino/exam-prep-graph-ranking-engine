# ═══════════════════════════════════════════════════
#  qubra-api Dockerfile — Optimized Multi-stage Build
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

# Build API
WORKDIR /app/qubra-api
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

# In monorepos, standalone output retains the folder structure (e.g. /app/qubra-api/...)
COPY --chown=nextjs:nodejs --from=builder /app/qubra-api/.next/standalone ./
COPY --chown=nextjs:nodejs --from=builder /app/qubra-api/.next/static ./qubra-api/.next/static
COPY --chown=nextjs:nodejs --from=builder /app/qubra-api/public ./qubra-api/public

COPY --chown=nextjs:nodejs --from=builder /app/qubra-api/src ./qubra-api/src
COPY --chown=nextjs:nodejs --from=builder /app/qubra-api/database ./qubra-api/database
COPY --chown=nextjs:nodejs --from=builder /app/qubra-api/prisma ./qubra-api/prisma
COPY --chown=nextjs:nodejs --from=builder /app/qubra-api/package.json ./qubra-api/package.json
COPY --chown=nextjs:nodejs --from=deps /app/node_modules ./node_modules

COPY --chown=nextjs:nodejs --from=builder /app/qubra-api/docker-entrypoint.prod.sh ./qubra-api/docker-entrypoint.prod.sh

USER nextjs
EXPOSE 3001
ENV PORT=3001
ENV HOSTNAME="0.0.0.0"
WORKDIR /app/qubra-api
ENTRYPOINT ["dumb-init", "--"]
CMD ["sh", "./docker-entrypoint.prod.sh"]
