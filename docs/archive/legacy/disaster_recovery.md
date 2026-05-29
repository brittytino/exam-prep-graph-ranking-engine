# Ranko Disaster Recovery Runbook

This document outlines the standard operating procedures for catastrophic failure recovery.

## 1. Database Restoration (PostgreSQL)

If the primary PostgreSQL database is corrupted or lost, restore from the latest automated snapshot:

### Step 1: Stop API traffic
Stop the API and BullMQ worker containers to prevent partial data writes during restoration.
```bash
docker compose -f docker-compose.prod.yml stop ranko-api
```

### Step 2: Drop and Recreate
```bash
docker exec -it ranko-postgres psql -U postgres -c "DROP DATABASE ranko;"
docker exec -it ranko-postgres psql -U postgres -c "CREATE DATABASE ranko;"
```

### Step 3: Restore from gzip dump
Locate the latest backup in `/mnt/backups/postgres/`.
```bash
zcat /mnt/backups/postgres/ranko_db_backup_20260528_100000.sql.gz | docker exec -i ranko-postgres psql -U postgres -d ranko
```

## 2. Redis Restoration

Redis acts as our primary rate-limiter, session cache, queue broker, and SSE state store.

### Step 1: Replace RDB file
Stop the Redis container.
```bash
docker compose -f docker-compose.prod.yml stop redis
```
Copy the latest RDB file into the volume directory.
```bash
cp /mnt/backups/redis/dump_20260528_100000.rdb /path/to/docker/volumes/redis_data/dump.rdb
```

### Step 2: Restart Redis
```bash
docker compose -f docker-compose.prod.yml start redis
```

## 3. RabbitMQ / BullMQ Recovery

If a massive failure occurs where jobs are looping in failure states or causing Out of Memory (OOM) errors:
1. Flush the BullMQ failed sets using Redis CLI:
```bash
docker exec -it ranko-redis redis-cli FLUSHALL
```
*(Warning: This deletes rate-limit histories and active SSE pub/sub channels. Clients will auto-reconnect via the exponential backoff implemented in useLiveTest).*

## 4. Rollback Strategy
If a deployment corrupts the schema, immediately rollback the container image using Docker compose tags and revert to the backup taken precisely before the deployment. 
Always run `scripts/db-backup.sh` before `docker compose up -d --build`.
