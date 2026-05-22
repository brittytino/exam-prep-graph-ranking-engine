import { Effect } from "effect";
import { Database, withDb, withTransaction } from "@/src/common/prisma.server";
import { DatabaseError } from "@/src/common/errors";
import { SyncUserOpts } from "./authTypes";

export const createOtp = (email: string, codeHash: string, expiresAt: Date) =>
  withDb((db) =>
    db.authOtp.create({
      data: { email, codeHash, expiresAt },
    })
  );

export const getActiveOtps = (email: string) =>
  withDb((db) =>
    db.authOtp.findMany({
      where: {
        email,
        consumedAt: null,
      },
      orderBy: { createdAt: "desc" },
      take: 3,
    })
  );

export const consumeOtp = (id: string) =>
  withDb((db) =>
    db.authOtp.update({
      where: { id },
      data: { consumedAt: new Date() },
    })
  );

export const syncUserTx = (email: string, adminEmail: string, opts?: SyncUserOpts) =>
  withTransaction(async (tx) => {
    let existing = await tx.user.findUnique({ where: { email } });

    if (existing) {
      existing = await tx.user.update({
        where: { email },
        data: {
          ...(opts?.fullName && !existing.fullName ? { fullName: opts.fullName } : {}),
          ...(opts?.googleSub ? { googleSub: opts.googleSub } : {}),
          ...(opts?.profilePictureUrl && !existing.profilePictureUrl
            ? { profilePictureUrl: opts.profilePictureUrl }
            : {}),
        },
      });
    } else {
      existing = await tx.user.create({
        data: {
          email,
          fullName: opts?.fullName ?? null,
          googleSub: opts?.googleSub ?? null,
          profilePictureUrl: opts?.profilePictureUrl ?? null,
        },
      });
    }

    if (email === adminEmail.toLowerCase() && existing.role !== "admin") {
      existing = await tx.user.update({
        where: { id: existing.id },
        data: { role: "admin" },
      });
    }

    if (opts?.targetExamIds?.length) {
      await tx.userTargetExam.createMany({
        data: opts.targetExamIds.map((examId) => ({
          userId: existing!.id,
          examId,
        })),
        skipDuplicates: true,
      });
    }

    return existing;
  });

export const getUserById = (id: string) =>
  withDb((db) =>
    db.user.findUnique({
      where: { id },
      select: { role: true, isActive: true, isSuspended: true },
    })
  );

export const recordDeviceRaw = (userId: string, fingerprint: string, ipAddress?: string, userAgent?: string) =>
  withDb((db) =>
    db.$executeRaw`
      INSERT INTO user_devices (user_id, fingerprint, ip_address, user_agent, last_seen_at)
      VALUES (${userId}::UUID, ${fingerprint}, ${ipAddress ?? null}, ${userAgent ?? null}, NOW())
      ON CONFLICT (user_id, fingerprint)
      DO UPDATE SET last_seen_at = NOW(), ip_address = EXCLUDED.ip_address
    `
  );
