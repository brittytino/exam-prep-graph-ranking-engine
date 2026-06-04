import fs from 'fs';
import path from 'path';
import { db } from '../src/common/db';

async function migrate() {
  console.log('🚀 Starting database migrations...');

  // Create migrations table if not exists
  await db`
    CREATE TABLE IF NOT EXISTS _migrations (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      executed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  const migrationsDir = path.join(__dirname, 'migrations');
  const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort();

  for (const file of files) {
    const [alreadyExecuted] = await db`
      SELECT id FROM _migrations WHERE name = ${file}
    `;

    if (alreadyExecuted) {
      console.log(`⏩ Skipping ${file} (already executed)`);
      continue;
    }

    console.log(`⚙️ Executing ${file}...`);
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');

    try {
      await db.begin(async sql_conn => {
        await sql_conn.unsafe(sql);
        await sql_conn`
          INSERT INTO _migrations (name) VALUES (${file})
        `;
      });
      console.log(`✅ Successfully executed ${file}`);
    } catch (error) {
      console.error(`❌ Error executing ${file}:`, error);
      process.exit(1);
    }
  }

  console.log('🏁 All migrations completed.');
  process.exit(0);
}

migrate().catch(err => {
  console.error('💥 Migration failed:', err);
  process.exit(1);
});
