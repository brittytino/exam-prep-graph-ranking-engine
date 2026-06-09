import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  datasource: {
    url: process.env['DATABASE_URL'] || 'postgresql://qubra:qubra_secret_change_in_prod@localhost:5433/qubra',
  },
});
