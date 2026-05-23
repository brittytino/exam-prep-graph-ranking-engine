#!/bin/sh
set -e

echo "Starting Ranko API Dev Environment..."

# Install dependencies if node_modules is missing or empty
if [ ! -d "node_modules" ] || [ -z "$(ls -A node_modules)" ]; then
  echo "node_modules not found. Running npm install..."
  npm install
fi

echo "Generating Prisma client..."
npx prisma generate

echo "Running Database Migrations..."
# Retry logic for migrations in case postgres is still booting
max_retries=5
count=0
until npm run migrate; do
  count=$((count+1))
  if [ $count -ge $max_retries ]; then
    echo "Migration failed after $max_retries attempts. Exiting."
    exit 1
  fi
  echo "Migration failed. Retrying in 5 seconds..."
  sleep 5
done

echo "Database is ready. Starting Next.js Dev Server..."
exec npm run dev
