import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import { createLogger } from './logger';

const log = createLogger('prisma');

const connectionString = process.env['DATABASE_URL'] || 'postgresql://ranko:ranko_secret_change_in_prod@localhost:5433/ranko';
const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log:
      process.env['NODE_ENV'] === 'production'
        ? ['error', 'warn']
        : ['query', 'error', 'warn'],
    errorFormat: 'pretty',
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

// Graceful shutdown
if (typeof process !== 'undefined') {
  process.on('beforeExit', async () => {
    await prisma.$disconnect();
    log.info('Prisma client disconnected');
  });
}

export default prisma;
