import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const connectionString = process.env.DATABASE_URL!;
const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({
  adapter,
  log: ['info', 'warn', 'error']
});

async function main() {
  console.log('🌱 Starting database seeding...');

  // 1. Seed Exams
  const tnpscGroup4 = await prisma.exam.upsert({
    where: { code: 'TNPSC-G4' },
    update: {},
    create: {
      code: 'TNPSC-G4',
      nameTa: 'TNPSC குரூப் 4',
      nameEn: 'TNPSC Group 4',
      isActive: true,
      sortOrder: 1,
    },
  });

  const tnpscGroup2 = await prisma.exam.upsert({
    where: { code: 'TNPSC-G2' },
    update: {},
    create: {
      code: 'TNPSC-G2',
      nameTa: 'TNPSC குரூப் 2',
      nameEn: 'TNPSC Group 2',
      isActive: true,
      sortOrder: 2,
    },
  });

  console.log('✅ Seeded Exams.');

  // 2. Seed Subjects
  const polity = await prisma.subject.upsert({
    where: { examId_code: { examId: tnpscGroup4.id, code: 'POLITY' } },
    update: {},
    create: {
      examId: tnpscGroup4.id,
      code: 'POLITY',
      nameTa: 'இந்திய அரசியல்',
      nameEn: 'Indian Polity',
      isActive: true,
      sortOrder: 1,
    },
  });

  console.log('✅ Seeded Subjects.');

  // 3. Seed Super Admin
  const adminEmail = 'admin@qubra.com';
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      fullName: 'Super Admin',
      username: 'superadmin',
      role: 'admin',
      onboardingCompleted: true,
      district: 'Chennai',
      isActive: true,
    },
  });

  console.log('✅ Seeded Super Admin User.');

  console.log('🎉 Seeding finished successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding: ', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
