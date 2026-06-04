#!/bin/bash
echo "Starting Qubra Chaos Tests"

# Restart Redis to simulate cache miss and connection drops
echo "[Chaos] Restarting Redis..."
docker restart qubra_redis_1 || echo "Redis container not found, skipping."

sleep 10

# Restart Postgres to test DB reconnection
echo "[Chaos] Restarting PostgreSQL..."
docker restart qubra_db_1 || echo "Postgres container not found, skipping."

sleep 15

# Simulate worker failure
echo "[Chaos] Killing Worker container..."
docker kill qubra_worker_1 || echo "Worker container not found, skipping."

sleep 5

echo "[Chaos] Starting Worker container back up..."
docker start qubra_worker_1 || echo "Worker container not found, skipping."

echo "Chaos test complete. Verify telemetry and BullMQ recovery."
