import { defineConfig } from 'prisma/config';

import * as fs from 'fs';
import * as path from 'path';

let dbUrl = process.env['DATABASE_URL'];
try {
  const envPath = path.resolve(__dirname, '../../.env');
  const envFile = fs.readFileSync(envPath, 'utf8');
  const dbUrlMatch = envFile.match(/^DATABASE_URL=(.*)$/m);
  if (dbUrlMatch) {
    dbUrl = dbUrlMatch[1].replace(/["']/g, '').trim();
  }
} catch (e) {
  // ignore
}

export default defineConfig({
  schema: 'schema.prisma',
  datasource: {
    url: dbUrl || 'postgresql://qubra:replace-with-secure-password@localhost:5433/qubra',
  },
});
