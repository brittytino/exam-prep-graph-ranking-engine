import { Prisma, PrismaClient } from "@prisma/client";

export async function logViolationTx(
  db: Prisma.TransactionClient | PrismaClient,
  params: {
    userId: string;
    sessionId: string;
    violationType: string;
    severity: string;
    metadataJson: any;
  }
) {
  return db.integrityViolation.create({
    data: params,
  });
}

export async function incrementWarningCountTx(
  db: Prisma.TransactionClient | PrismaClient,
  sessionId: string,
  userId: string
) {
  return db.testSession.update({
    where: { id: sessionId, userId },
    data: { warningCount: { increment: 1 } },
  });
}

export async function terminateSessionTx(
  db: Prisma.TransactionClient | PrismaClient,
  sessionId: string,
  userId: string
) {
  return db.testSession.update({
    where: { id: sessionId, userId },
    data: { status: "terminated" },
  });
}

export async function getSessionIntegrityStateTx(
  db: Prisma.TransactionClient | PrismaClient,
  sessionId: string,
  userId: string
) {
  return db.testSession.findFirst({
    where: { id: sessionId, userId },
    select: { id: true, status: true, warningCount: true, tabFingerprint: true },
  });
}
