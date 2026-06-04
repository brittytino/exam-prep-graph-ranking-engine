import postgres from 'postgres';
import { env } from '../config/env';

const globalForDb = global as unknown as { db: ReturnType<typeof postgres> };

import { Redacted } from "effect";
export const db = globalForDb.db || postgres(Redacted.value(env.DATABASE_URL), {
  max: 10,
  idle_timeout: 20,
  connect_timeout: 30,
});

if (process.env.NODE_ENV !== 'production') globalForDb.db = db;
