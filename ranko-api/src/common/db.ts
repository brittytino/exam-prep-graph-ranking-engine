import postgres from 'postgres';
import { env } from '@/src/config/env';

const globalForDb = global as unknown as { db: ReturnType<typeof postgres> };

export const db = globalForDb.db || postgres(env.DATABASE_URL, {
  max: 10,
  idle_timeout: 20,
  connect_timeout: 30,
});

if (process.env.NODE_ENV !== 'production') globalForDb.db = db;
