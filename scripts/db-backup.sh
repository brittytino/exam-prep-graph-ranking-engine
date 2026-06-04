#!/bin/bash
set -e

# Configuration
BACKUP_DIR="/mnt/backups/postgres"
DATE=$(date +"%Y%m%d_%H%M%S")
DB_NAME="qubra"
DB_USER="postgres"
FILE_NAME="qubra_db_backup_$DATE.sql.gz"

mkdir -p "$BACKUP_DIR"

echo "Starting PostgreSQL backup for database: $DB_NAME"

# Dump and compress
docker exec qubra-postgres pg_dump -U "$DB_USER" "$DB_NAME" | gzip > "$BACKUP_DIR/$FILE_NAME"

# Delete backups older than 30 days
find "$BACKUP_DIR" -type f -name "*.sql.gz" -mtime +30 -exec rm {} \;

echo "Backup completed successfully: $BACKUP_DIR/$FILE_NAME"

# Redis snapshot backup
REDIS_BACKUP_DIR="/mnt/backups/redis"
mkdir -p "$REDIS_BACKUP_DIR"
docker exec qubra-redis redis-cli SAVE
docker cp qubra-redis:/data/dump.rdb "$REDIS_BACKUP_DIR/dump_$DATE.rdb"

# Delete Redis backups older than 7 days
find "$REDIS_BACKUP_DIR" -type f -name "*.rdb" -mtime +7 -exec rm {} \;

echo "Redis backup completed successfully: $REDIS_BACKUP_DIR/dump_$DATE.rdb"
