import prisma from '../src/common/prisma';
import bcrypt from 'bcryptjs';

async function main() {
  console.log('🌱 Starting mock data seed...');

  // 1. Clean Database
  console.log('🧹 Wiping existing database (TRUNCATE CASCADE)...');
  await prisma.$executeRawUnsafe(`TRUNCATE TABLE users, exams, subjects, topics, questions CASCADE`);

  console.log('📦 Creating mock data...');

  // 2. Create Exams
  const exam1 = await prisma.exam.create({
    data: {
      nameEn: 'TNPSC Group 4',
      nameTa: 'TNPSC குரூப் 4',
      code: 'TNPSC-G4',
      isActive: true,
    }
  });

  // 3. Create Users
  const users = [];

  for (let i = 1; i <= 50; i++) {
    const user = await prisma.user.create({
      data: {
        email: `student${i}@qubra.app`,
        phone: `98765432${i.toString().padStart(2, '0')}`,
        fullName: `Student ${i}`,
        role: 'student',
        isActive: true,
        createdAt: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000), // Random created date up to 90 days ago
      }
    });

    // Target Exam
    await prisma.userTargetExam.create({
      data: { userId: user.id, examId: exam1.id }
    });

    // Wallet
    await prisma.$executeRaw`
      INSERT INTO wallets (user_id, balance_paise, updated_at)
      VALUES (${user.id}::UUID, ${Math.floor(Math.random() * 50000)}, NOW())
    `;

    // Streaks
    await prisma.userStreak.create({
      data: {
        userId: user.id,
        currentStreak: Math.floor(Math.random() * 15),
        bestStreak: Math.floor(Math.random() * 30),
        lastActiveDate: new Date(),
      }
    });

    users.push(user);
  }

  // 4. Create Mock Questions for the exam
  const subject1 = await prisma.subject.create({
    data: { examId: exam1.id, code: 'TAMIL', nameEn: 'General Tamil', nameTa: 'பொதுத் தமிழ்' }
  });

  const topics = [];
  for (let i = 1; i <= 5; i++) {
    topics.push(await prisma.topic.create({
      data: { subjectId: subject1.id, code: `T${i}`, nameEn: `Topic ${i}`, nameTa: `தலைப்பு ${i}` }
    }));
  }

  const questions = [];
  for (let i = 1; i <= 100; i++) {
    questions.push(await prisma.question.create({
      data: {
        examId: exam1.id,
        topicId: topics[i % topics.length]!.id,
        difficulty: 'medium',
        languageMode: 'bilingual',
        questionTa: `மாதிரி கேள்வி ${i}?`,
        questionEn: `Sample Question ${i}?`,
        optionsTa: ['விருப்பம் A', 'விருப்பம் B', 'விருப்பம் C', 'விருப்பம் D'],
        optionsEn: ['Option A', 'Option B', 'Option C', 'Option D'],
        answerIndex: Math.floor(Math.random() * 4),
        marks: 1.0,
        negativeMarks: 0.25,
      }
    }));
  }

  console.log('✅ Mock data seeded successfully!');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
