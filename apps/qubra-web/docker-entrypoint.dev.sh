#!/bin/sh
set -e

echo "Starting Qubra Web Dev Environment..."

if [ ! -d "node_modules" ] || [ -z "$(ls -A node_modules)" ]; then
  echo "node_modules not found. Running npm install..."
  npm install
fi

echo "Starting Next.js Dev Server..."
exec npm run dev
