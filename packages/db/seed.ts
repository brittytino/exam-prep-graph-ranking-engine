import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const connectionString = process.env.DATABASE_URL!;
const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({
  adapter,
  log: ['info', 'warn', 'error'],
});

async function main() {
  console.log('🌱 Starting database seeding...');

  // ── 1. Exams ────────────────────────────────────────────────────────────
  const tnpscGroup4 = await prisma.exam.upsert({
    where: { code: 'TNPSC-G4' },
    update: {},
    create: { code: 'TNPSC-G4', nameTa: 'TNPSC குரூப் 4', nameEn: 'TNPSC Group 4', isActive: true, sortOrder: 1 },
  });

  const tnpscGroup2 = await prisma.exam.upsert({
    where: { code: 'TNPSC-G2' },
    update: {},
    create: { code: 'TNPSC-G2', nameTa: 'TNPSC குரூப் 2', nameEn: 'TNPSC Group 2', isActive: true, sortOrder: 2 },
  });

  console.log('✅ Seeded Exams.');

  // ── 2. Subjects ─────────────────────────────────────────────────────────
  const subjectDefs = [
    { examId: tnpscGroup4.id, code: 'POLITY',    nameTa: 'இந்திய அரசியல்',  nameEn: 'Indian Polity',  sortOrder: 1 },
    { examId: tnpscGroup4.id, code: 'HISTORY',   nameTa: 'வரலாறு',           nameEn: 'History',        sortOrder: 2 },
    { examId: tnpscGroup4.id, code: 'GEOGRAPHY', nameTa: 'புவியியல்',         nameEn: 'Geography',      sortOrder: 3 },
    { examId: tnpscGroup4.id, code: 'MATHS',     nameTa: 'கணிதம்',           nameEn: 'Mathematics',    sortOrder: 4 },
    { examId: tnpscGroup4.id, code: 'SCIENCE',   nameTa: 'அறிவியல்',          nameEn: 'Science',        sortOrder: 5 },
  ];
  for (const s of subjectDefs) {
    await prisma.subject.upsert({
      where:  { examId_code: { examId: s.examId, code: s.code } },
      update: {},
      create: { ...s, isActive: true },
    });
  }
  console.log('✅ Seeded Subjects.');

  // ── 3. Mock Test Products ───────────────────────────────────────────────
  const examList = [tnpscGroup4, tnpscGroup2];
  for (const exam of examList) {
    await prisma.mockTestProduct.upsert({
      where:  { id: `diag-${exam.id}` },
      create: {
        id: `diag-${exam.id}`,
        title:           `${exam.nameEn} Diagnostic Test`,
        titleTa:         `${exam.nameTa} நோய் கண்டறிதல் தேர்வு`,
        examId:          exam.id,
        type:            'DIAGNOSTIC',
        questionCount:   50,
        durationMinutes: 60,
        pricePaise:      0,
        priceQubits:     0,
        isFree:          true,
        isDiagnostic:    true,
      },
      update: {},
    });
    await prisma.mockTestProduct.upsert({
      where:  { id: `full-${exam.id}` },
      create: {
        id: `full-${exam.id}`,
        title:           `${exam.nameEn} Full Mock Test`,
        titleTa:         `${exam.nameTa} முழு மாதிரி தேர்வு`,
        examId:          exam.id,
        type:            'FULL',
        questionCount:   200,
        durationMinutes: 180,
        pricePaise:      1500,
        priceQubits:     150,
        isFree:          false,
        isDiagnostic:    false,
      },
      update: {},
    });
  }
  console.log('✅ Seeded Mock Test Products.');

  // ── 4. Achievements ─────────────────────────────────────────────────────
  const achievements = [
    { key: 'FIRST_FLASH',      title: 'Flash Starter',    titleTa: 'முதல் ஃப்ளாஷ்',       description: 'Completed your first Flash Challenge',   iconEmoji: '⚡', qubitReward: 20  },
    { key: 'PERFECT_FLASH',    title: 'Perfect Flash',    titleTa: 'சரியான பதில்',          description: 'Scored 10/10 in a Flash Challenge',      iconEmoji: '🎯', qubitReward: 50  },
    { key: 'STREAK_7',         title: '7-Day Warrior',    titleTa: '7 நாள் வீரன்',          description: 'Maintained a 7-day study streak',        iconEmoji: '🔥', qubitReward: 50  },
    { key: 'STREAK_30',        title: 'Monthly Champion', titleTa: 'மாத சாம்பியன்',         description: 'Maintained a 30-day study streak',       iconEmoji: '👑', qubitReward: 200 },
    { key: 'FIRST_TEST',       title: 'Test Taker',       titleTa: 'தேர்வாளர்',             description: 'Completed your first mock test',         iconEmoji: '📝', qubitReward: 25  },
    { key: 'CENTURY_SCORE',    title: 'Century',          titleTa: 'நூற்றோர்',               description: 'Scored 100+ marks in a mock test',       iconEmoji: '💯', qubitReward: 75  },
    { key: 'DISTRICT_TOP_10',  title: 'District Star',    titleTa: 'மாவட்ட நட்சத்திரம்',   description: 'Ranked top 10 in your district',         iconEmoji: '⭐', qubitReward: 100 },
    { key: 'VETRI_VEERAN',     title: 'Vetri Veeran',     titleTa: 'வெற்றி வீரன்',          description: 'Cleared a government exam using Qubra',  iconEmoji: '🏆', qubitReward: 500 },
    { key: 'FIRST_BATTLE_WIN', title: 'Battle Victor',    titleTa: 'போர் வெற்றியாளர்',     description: 'Won your first Battle Mode challenge',   iconEmoji: '⚔️', qubitReward: 30  },
    { key: 'COMMUNITY_HELPER', title: 'Community Helper', titleTa: 'சமூக உதவியாளர்',       description: 'Had an answer accepted in Doubt Forum',  iconEmoji: '🤝', qubitReward: 50  },
  ];
  for (const a of achievements) {
    await prisma.achievement.upsert({ where: { key: a.key }, create: a, update: {} });
  }
  console.log('✅ Seeded Achievements.');

  // ── 5. District Cutoff Data ─────────────────────────────────────────────
  const categories     = ['OC', 'BC', 'MBC', 'SC', 'ST'];
  const sampleDistricts = ['Chennai', 'Coimbatore', 'Madurai', 'Tirunelveli', 'Salem'];
  for (const district of sampleDistricts) {
    for (const category of categories) {
      for (let year = 2019; year <= 2024; year++) {
        const baseCutoff = category === 'OC' ? 145 : category === 'BC' ? 138 :
                           category === 'MBC' ? 133 : category === 'SC' ? 125 : 118;
        const variation  = (Math.random() - 0.5) * 10;
        await prisma.districtCutoff.upsert({
          where:  { examId_district_category_year: { examId: tnpscGroup4.id, district, category, year } },
          create: { examId: tnpscGroup4.id, district, category, year, cutoffScore: baseCutoff + variation, totalMarks: 200, postCount: 5 },
          update: {},
        });
      }
    }
  }
  console.log('✅ Seeded District Cutoff Data.');

  // ── 6. Super Admin ──────────────────────────────────────────────────────
  await prisma.user.upsert({
    where:  { email: 'admin@qubra.com' },
    update: {},
    create: {
      email:               'admin@qubra.com',
      fullName:            'Super Admin',
      username:            'superadmin',
      role:                'admin',
      onboardingCompleted: true,
      district:            'Chennai',
      isActive:            true,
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
