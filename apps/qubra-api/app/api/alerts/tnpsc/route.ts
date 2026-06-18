import { NextRequest } from 'next/server';
import { handleError, ok } from '@/src/common/http';
import { requireSession } from '@/src/common/auth';
import prisma from '@/src/common/prisma';
import { getQueue } from '@/src/jobs/queues';

// GET /api/alerts/tnpsc  — Last 20 TNPSC alerts for user's active exams
export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);

    // Get user's target exam IDs via the UserTargetExam relation
    const userExams = await prisma.userTargetExam.findMany({
      where: { userId: session.sub },
      select: { examId: true },
    });
    const examIds = userExams.map((e) => e.examId);

    const alerts = await prisma.tNPSCAlert.findMany({
      where: examIds.length > 0
        ? { examIds: { hasSome: examIds } }
        : {},
      orderBy: { publishedAt: 'desc' },
      take: 20,
      select: {
        id: true,
        title: true,
        titleTa: true,
        summary: true,
        summaryTa: true,
        alertType: true,
        sourceUrl: true,
        publishedAt: true,
        createdAt: true,
      },
    });

    return ok(alerts);
  } catch (e) {
    return handleError(e, 'Failed to fetch TNPSC alerts');
  }
}

// POST /api/alerts/tnpsc/scrape  — Admin manually triggers scraper
export async function POST(request: NextRequest) {
  try {
    await requireSession(request, ['admin']);

    const alertsQueue = getQueue('qubra_tnpsc_alerts' as any);
    const job = await alertsQueue.add('scrape_tnpsc', {}, {
      jobId: `manual-scrape-${Date.now()}`,
    });

    return ok({ jobId: job.id, message: 'TNPSC scraper triggered' });
  } catch (e) {
    return handleError(e, 'Failed to trigger TNPSC scraper');
  }
}
