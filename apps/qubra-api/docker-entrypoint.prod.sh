#!/bin/sh
set -e

echo "Starting Qubra API Production Server..."

echo "Generating Prisma client..."
npx prisma generate

echo "Running Database Migrations..."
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

echo "Database migrations complete. Starting Server..."
exec node server.js
