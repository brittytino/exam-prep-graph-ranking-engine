#!/bin/sh
set -e

echo "Enabling corepack and pnpm..."
corepack enable
corepack prepare pnpm@9.15.0 --activate

echo "Starting Qubra Dev Environment..."

# Navigate to root to install dependencies properly for monorepo
cd /app

if [ ! -d "node_modules" ] || [ -z "$(ls -A node_modules)" ]; then
  echo "node_modules not found at root. Running pnpm install..."
  pnpm install
fi

echo "Generating Prisma client..."
pnpm --filter @qubra/db db:generate

# Navigate back to the specific app
cd $PWD

if [ "$WORKER_MODE" = "true" ]; then
  echo "Starting Worker..."
  exec pnpm run worker
else
  echo "Starting Next.js Dev Server..."
  exec pnpm run dev
fi
