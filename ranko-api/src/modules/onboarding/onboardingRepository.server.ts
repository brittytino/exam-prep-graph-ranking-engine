import { Effect } from "effect";
import { Prisma } from "@prisma/client";
import { DatabaseError } from "@/src/common/errors";
import { withDb, withTransaction } from "@/src/common/prisma.server";
import { Step1Type, Step2Type, Step3Type } from "@ranko/shared";

export const getOnboardingProgressTx = (tx: Prisma.TransactionClient, userId: string) =>
  Effect.tryPromise({
    try: () => tx.onboardingProgress.findUnique({ where: { userId } }),
    catch: (e) => new DatabaseError({ message: "Failed to get onboarding progress", details: e }),
  });

export const saveOnboardingStepTx = (tx: Prisma.TransactionClient, userId: string, step: number, fieldName: string, data: unknown) =>
  Effect.tryPromise({
    try: () =>
      tx.onboardingProgress.upsert({
        where: { userId },
        create: {
          userId,
          stepCompleted: step,
          [fieldName]: data,
        },
        update: {
          stepCompleted: step,
          [fieldName]: data,
          updatedAt: new Date(),
        },
      }),
    catch: (e) => new DatabaseError({ message: `Failed to save onboarding step ${step}`, details: e }),
  });

export const completeOnboardingDbTx = (
  tx: Prisma.TransactionClient,
  userId: string,
  step1: Step1Type,
  step2: Step2Type,
  step3: Step3Type,
  bonusPaise: number,
  nanoidStr: string
) =>
  Effect.tryPromise({
    try: async () => {
      // Step 1: Check if already completed (with lock)
      const [progressRow] = await tx.$queryRaw<{ user_id: string; completed_at: Date | null }[]>`
        SELECT user_id, completed_at FROM onboarding_progress
        WHERE user_id = ${userId}::UUID
        FOR UPDATE
      `;

      if (progressRow?.completed_at) {
        const referralCode = await tx.referralCode.findUnique({
          where: { userId },
          select: { code: true },
        });
        return { alreadyCompleted: true, referralCode: referralCode?.code ?? '' };
      }

      // Step 2: Check username uniqueness
      const usernameConflict = await tx.user.findFirst({
        where: { username: step1.username, NOT: { id: userId } },
        select: { id: true },
      });
      if (usernameConflict) throw new Error("USERNAME_CONFLICT");

      // Step 3: Update user profile with all new fields
      await tx.user.update({
        where: { id: userId },
        data: {
          username:           step1.username,
          fullName:           step1.fullName,
          phone:              step1.phone ?? null,
          profilePictureUrl:  step2.profilePictureUrl ?? null,
          district:           step2.district ?? null,
          dailyGoalMinutes:   step3.dailyGoalMinutes ?? 60,
          locale:             step3.preferredLanguage === 'ta' ? 'ta-IN' : step3.preferredLanguage === 'en' ? 'en-US' : 'ta-IN',
          onboardingCompleted: true,
        },
      });

      // Step 3.5: Sync target exams
      if (step2.targetExamIds && step2.targetExamIds.length > 0) {
        // Delete old target exams first
        await tx.userTargetExam.deleteMany({ where: { userId } });
        // Insert new ones
        await tx.userTargetExam.createMany({
          data: step2.targetExamIds.map(examId => ({
            userId,
            examId,
          })),
          skipDuplicates: true,
        });
      }

      // Step 3.8: Link Referral if provided
      if (step1.referralCode) {
        const referrerCodeRow = await tx.referralCode.findUnique({
          where: { code: step1.referralCode }
        });
        if (referrerCodeRow && referrerCodeRow.userId !== userId) {
          // Attempt to create referral, ignore if already exists (refereeId is unique)
          await tx.referral.create({
            data: {
              referrerId: referrerCodeRow.userId,
              refereeId: userId,
              code: step1.referralCode,
              status: 'pending'
            }
          }).catch(() => {
             // Silently catch duplicate referral
          });
        }
      }

      // Step 4: Ensure wallet exists
      await tx.$executeRaw`
        INSERT INTO wallets (user_id, balance_paise, updated_at)
        VALUES (${userId}::UUID, 0, NOW())
        ON CONFLICT (user_id) DO NOTHING
      `;

      // Step 5: Credit onboarding bonus
      const bonusKey = `onboarding_bonus:${userId}`;
      const existingBonus = await tx.walletTransaction.findUnique({
        where: { idempotencyKey: bonusKey },
      });

      if (!existingBonus && bonusPaise > 0) {
        const [wallet] = await tx.$queryRaw<{ balance_paise: number }[]>`
          SELECT balance_paise FROM wallets WHERE user_id = ${userId}::UUID FOR UPDATE
        `;
        const newBalance = (wallet?.balance_paise ?? 0) + bonusPaise;

        await tx.$executeRaw`
          UPDATE wallets SET balance_paise = ${newBalance}, updated_at = NOW()
          WHERE user_id = ${userId}::UUID
        `;

        await tx.walletTransaction.create({
          data: {
            userId,
            amountPaise: bonusPaise,
            balanceAfterPaise: newBalance,
            type: "onboarding_bonus",
            idempotencyKey: bonusKey,
            metadata: { reason: 'Welcome bonus for completing onboarding' },
          },
        });
      }

      // Step 6: Initialize streak
      await tx.$executeRaw`
        INSERT INTO user_streaks (user_id, current_streak, best_streak, updated_at)
        VALUES (${userId}::UUID, 0, 0, NOW())
        ON CONFLICT (user_id) DO NOTHING
      `;

      // Step 7: Create notification preferences
      await tx.$executeRaw`
        INSERT INTO notification_preferences (user_id, updated_at)
        VALUES (${userId}::UUID, NOW())
        ON CONFLICT (user_id) DO NOTHING
      `;

      // Step 8: Generate referral code
      let referralCode = '';
      const existing = await tx.referralCode.findUnique({ where: { userId } });
      if (!existing) {
        referralCode = nanoidStr;
        try {
          await tx.referralCode.create({ data: { userId, code: referralCode } });
        } catch {
          throw new Error("REFERRAL_CODE_COLLISION");
        }
      } else {
        referralCode = existing.code;
      }

      // Step 9: Process incoming referral code
      let referralId: string | null = null;
      if (step1.referralCode) {
        const refCode = await tx.referralCode.findUnique({
          where: { code: step1.referralCode.toUpperCase() },
          include: { user: { select: { id: true } } },
        });

        if (refCode && refCode.userId !== userId) {
          const refExisting = await tx.referral.findUnique({ where: { refereeId: userId } });
          if (!refExisting) {
            const referral = await tx.referral.create({
              data: {
                referrerId: refCode.userId,
                refereeId: userId,
                code: step1.referralCode.toUpperCase(),
                status: 'pending',
              },
            });
            referralId = referral.id;
          }
        }
      }

      // Step 10: Mark onboarding complete
      await tx.onboardingProgress.update({
        where: { userId },
        data: { completedAt: new Date() },
      });

      return { alreadyCompleted: false, referralCode, referralId };
    },
    catch: (e) => new DatabaseError({ message: e instanceof Error ? e.message : "Failed to complete onboarding", details: e }),
  });
