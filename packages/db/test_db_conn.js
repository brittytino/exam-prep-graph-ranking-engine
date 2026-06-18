const { PrismaClient } = require('@prisma/client');

async function testUrl(url) {
  process.env.DATABASE_URL = url;
  const prisma = new PrismaClient({
    log: ['query']
  });
  try {
    await prisma.$connect();
    console.log(`SUCCESS: connected to ${url}`);
    const res = await prisma.$queryRawUnsafe('SELECT current_database(), current_user');
    console.log('Result:', res);
    await prisma.$disconnect();
    return true;
  } catch (err) {
    console.log(`FAILED: ${url} - ${err.message}`);
    try {
      await prisma.$disconnect();
    } catch (e) {}
    return false;
  }
}

async function main() {
  const urls = [
    'postgresql://postgres:postgres@localhost:5432/postgres',
    'postgresql://postgres:postgres@localhost:5432/qubra',
    'postgresql://postgres:postgres@localhost:5432/ranko',
    'postgresql://postgres:postgres@127.0.0.1:5432/postgres',
    'postgresql://postgres:postgres@127.0.0.1:5432/qubra',
    'postgresql://postgres:postgres@127.0.0.1:5432/ranko',
    'postgresql://ranko:ranko_secret_change_in_prod@localhost:5432/ranko',
    'postgresql://postgres:password@localhost:5432/postgres',
    'postgresql://postgres:root@localhost:5432/postgres',
    'postgresql://qubra:qubra_secret_change_in_prod@localhost:5432/qubra',
  ];
  for (const url of urls) {
    if (await testUrl(url)) {
      console.log('=== FOUND WORKING CONNECTION:', url);
      break;
    }
  }
}

main().catch(err => console.error(err));
