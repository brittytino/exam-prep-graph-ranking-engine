import { NextRequest } from 'next/server';
import { ok, handleError } from '@/src/common/http';
import { requireSession } from '@/src/common/auth';
import prisma from '@/src/common/prisma';
import { getRedis } from '@/src/common/redis';

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);

    const [user, streak, targetExams, wallet, unreadCount] = await Promise.all([
      prisma.user.findUnique({
        where: { id: session.sub },
        select: {
          id: true,
          email: true,
          fullName: true,
          username: true,
          phone: true,
          role: true,
          locale: true,
          profilePictureUrl: true,
          onboardingCompleted: true,
          dailyGoalMinutes: true,
          createdAt: true,
        },
      }),
      prisma.userStreak.findUnique({
        where: { userId: session.sub },
        select: { currentStreak: true, bestStreak: true, lastActiveDate: true },
      }),
      prisma.userTargetExam.findMany({
        where: { userId: session.sub },
        include: {
          exam: {
            select: { id: true, code: true, nameTa: true, nameEn: true, examDate: true },
          },
        },
      }),
      prisma.wallet.findUnique({
        where: { userId: session.sub },
        select: { balancePaise: true },
      }),
      prisma.notification.count({
        where: { userId: session.sub, isRead: false },
      }),
    ]);

    if (!user) {
      return handleError(new Error('User not found'));
    }

    return ok({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        username: user.username,
        phone: user.phone,
        role: user.role,
        locale: user.locale,
        profilePictureUrl: user.profilePictureUrl,
        onboardingCompleted: user.onboardingCompleted,
        dailyGoalMinutes: user.dailyGoalMinutes,
        createdAt: user.createdAt,
        streak: streak
          ? {
              currentStreak: streak.currentStreak,
              bestStreak: streak.bestStreak,
              lastActiveDate: streak.lastActiveDate,
            }
          : null,
        targetExams: targetExams.map((ute: { exam: { id: string; code: string; nameTa: string; nameEn: string | null; examDate: Date | null } }) => ute.exam),
        walletBalance: wallet?.balancePaise ?? 0,
        unreadNotificationCount: unreadCount,
      }
    });
  } catch (error) {
    return handleError(error, 'Failed to fetch profile');
  }
}
