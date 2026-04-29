#!/bin/bash

# Run database migrations for Ranko API
echo "🔄 Running migrations..."

# Ensure we are in the API directory
cd "$(dirname "$0")/.."

# Run the migration script using ts-node or equivalent
# In production, this would be part of the container entrypoint
npx tsx database/migrate.ts
