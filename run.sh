#!/bin/bash

# ═══════════════════════════════════════════════════
#  Ranko Ecosystem — Unified Runner (Linux/macOS)
#  Starts: PostgreSQL, Redis, RabbitMQ, API, Web
# ═══════════════════════════════════════════════════

set -e

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
CYAN='\033[0;36m'
NC='\033[0m'

echo -e "${BLUE}═══════════════════════════════════════════════════${NC}"
echo -e "${BLUE}   Ranko Production Ecosystem — Startup Script      ${NC}"
echo -e "${BLUE}═══════════════════════════════════════════════════${NC}"

# ── 1. Environment Check ────────────────────────────────────────────────────
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠️  .env not found. Copying from .env.example...${NC}"
    if [ -f .env.example ]; then
        cp .env.example .env
        echo -e "${GREEN}✅ .env created. Please update with your actual credentials!${NC}"
    else
        echo -e "${RED}❌ No .env.example found. Creating minimal .env...${NC}"
        cat > .env << 'EOF'
POSTGRES_USER=ranko
POSTGRES_PASSWORD=ranko_secret_change_in_prod
POSTGRES_DB=ranko
POSTGRES_PORT=5433
JWT_SECRET=ranko-jwt-master-secret-2025-prod-secure-key-minimum-48-chars
REDIS_PORT=6380
RABBITMQ_USER=ranko
RABBITMQ_PASS=ranko_secret_change_in_prod
RABBITMQ_PORT=5673
RABBITMQ_MANAGEMENT_PORT=15673
GOOGLE_CLIENT_ID=181620552130-mljrodbq5j9b66f6d4701oaa13d9i65k.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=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
APP_BASE_URL=http://localhost:3001
WEB_BASE_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:3001
API_PORT=3001
WEB_PORT=3000
EOF
    fi
fi

# ── 2. Parse Port Variables for Summary ──────────────────────────────────────
# We avoid 'source .env' to prevent bash executing unquoted values as commands
API_PORT=$(grep '^API_PORT=' .env | cut -d '=' -f2 | tr -d '"' | tr -d "'")
WEB_PORT=$(grep '^WEB_PORT=' .env | cut -d '=' -f2 | tr -d '"' | tr -d "'")
RABBITMQ_PORT=$(grep '^RABBITMQ_MANAGEMENT_PORT=' .env | cut -d '=' -f2 | tr -d '"' | tr -d "'")

API_PORT=${API_PORT:-3001}
WEB_PORT=${WEB_PORT:-3000}
RABBITMQ_PORT=${RABBITMQ_PORT:-15673}

# ── 3. Start Infrastructure (DB, Cache, Queue) ────────────────────────────
echo -e "\n${BLUE}📦 Step 1: Starting Core Infrastructure (postgres, redis, rabbitmq)...${NC}"
docker compose up -d --remove-orphans postgres redis rabbitmq

# ── 4. Wait for PostgreSQL ────────────────────────────────────────────────
echo -e "${BLUE}⏳ Waiting for PostgreSQL to be healthy...${NC}"
MAX_RETRIES=30
COUNT=0
until [ "$(docker inspect -f '{{.State.Health.Status}}' ranko-postgres 2>/dev/null)" = "healthy" ]; do
    if [ $COUNT -ge $MAX_RETRIES ]; then
        echo -e "${RED}❌ PostgreSQL failed to start. Check: docker logs ranko-postgres${NC}"
        exit 1
    fi
    printf '.'
    sleep 2
    COUNT=$((COUNT+1))
done
echo -e "\n${GREEN}✅ PostgreSQL is healthy!${NC}"

# ── 5. Build API Image ────────────────────────────────────────────────────
echo -e "\n${BLUE}🏗️  Step 2: Building API image...${NC}"
docker compose build ranko-api

# ── 6. Run Database Migrations ────────────────────────────────────────────
echo -e "\n${BLUE}🔄 Step 3: Running Database Migrations...${NC}"
# Use the internal DB URL for migration run
docker compose run --rm ranko-api npm run migrate 2>/dev/null || {
    echo -e "${YELLOW}⚠️  Migration command failed or no new migrations. Continuing...${NC}"
}
echo -e "${GREEN}✅ Migrations check done!${NC}"

# ── 7. Build Web Image ────────────────────────────────────────────────────
echo -e "\n${BLUE}🏗️  Step 4: Building Web image...${NC}"
docker compose build ranko-web

# ── 8. Start All Services ───────────────────────────────────────────
echo -e "\n${BLUE}🚀 Step 5: Starting all Ranko services...${NC}"
docker compose up -d --remove-orphans

# ── 9. Done ──────────────────────────────────────────────────────────────
echo -e "\n${GREEN}═══════════════════════════════════════════════════${NC}"
echo -e "${GREEN}   ✨ Ranko Ecosystem is UP and RUNNING!            ${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
echo -e "  📍 Web Dashboard: ${CYAN}http://localhost:${WEB_PORT}${NC}"
echo -e "  📍 API Backend:   ${CYAN}http://localhost:${API_PORT}/api/health${NC}"
echo -e "  📍 RabbitMQ UI:   ${CYAN}http://localhost:${RABBITMQ_PORT}${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
echo -e "${YELLOW}Google OAuth redirect URI must be registered as:${NC}"
echo -e "  ${CYAN}http://localhost:${API_PORT}/api/auth/google${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
echo -e "Use '${YELLOW}docker compose logs -f${NC}' to tail all logs."
