#!/bin/bash

# ═══════════════════════════════════════════════════
#  Ranko Ecosystem — Unified Runner (Linux/macOS)
# ═══════════════════════════════════════════════════

set -e

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}═══════════════════════════════════════════════════${NC}"
echo -e "${BLUE}   Ranko Production Ecosystem — Startup Script      ${NC}"
echo -e "${BLUE}═══════════════════════════════════════════════════${NC}"

# 1. Environment Check
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠️  .env file not found. Copying from .env.example...${NC}"
    cp .env.example .env
    echo -e "${GREEN}✅ .env created. Please update it with your actual credentials!${NC}"
fi

# 2. Build and Start Infrastructure
echo -e "\n${BLUE}📦 Step 1: Starting Core Infrastructure...${NC}"
docker compose up -d postgres redis rabbitmq

# 3. Wait for Postgres
echo -e "${BLUE}⏳ Waiting for PostgreSQL health check...${NC}"
MAX_RETRIES=30
COUNT=0
until [ "$(docker inspect -f {{.State.Health.Status}} ranko-postgres 2>/dev/null)" == "healthy" ]; do
    if [ $COUNT -ge $MAX_RETRIES ]; then
        echo -e "${RED}❌ Postgres took too long to start. Check 'docker logs ranko-postgres'${NC}"
        exit 1
    fi
    sleep 2
    COUNT=$((COUNT+1))
done
echo -e "${GREEN}✅ PostgreSQL is healthy!${NC}"

# 4. Build API for Migrations
echo -e "\n${BLUE}🏗️  Step 2: Building API image for migrations...${NC}"
docker compose build ranko-api

# 5. Run Migrations
echo -e "\n${BLUE}🔄 Step 3: Running Database Migrations...${NC}"
docker compose run --rm ranko-api npm run migrate || { echo -e "${RED}❌ Migration failed!${NC}"; exit 1; }
echo -e "${GREEN}✅ Migrations completed successfully!${NC}"

# 6. Start All Services
echo -e "\n${BLUE}🚀 Step 4: Starting all Ranko Services...${NC}"
docker compose up -d

echo -e "\n${GREEN}═══════════════════════════════════════════════════${NC}"
echo -e "${GREEN}   ✨ Ranko Ecosystem is now UP and RUNNING!        ${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
echo -e "  📍 API Backend:   ${BLUE}http://localhost:3001/api/health${NC}"
echo -e "  📍 Web Dashboard: ${BLUE}http://localhost:3000${NC}"
echo -e "  📍 Mobile Web:    ${BLUE}http://localhost:8080${NC}"
echo -e "  📍 RabbitMQ UI:   ${BLUE}http://localhost:15672 (ranko/ranko_secret)${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
echo -e "Use 'docker compose logs -f' to see real-time logs."
