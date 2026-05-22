import { Effect } from "effect";
import { Database, withDb } from "@/src/common/prisma.server";
import { DatabaseError } from "@/src/common/errors";
import {
  ListUsersQueryDto,
  UpdateUserRoleDto,
  CreateExamDto,
  CreateSubjectDto,
  CreateTopicDto,
  CreatorVerificationDto,
  SystemStatsDto,
} from "./adminSchema";

// ─── User Repository ──────────────────────────────────────────────────────────

export const listUsers = (
  query: ListUsersQueryDto
): Effect.Effect<{ users: unknown[]; total: number }, DatabaseError, Database> =>
  withDb(async (db) => {
    const offset = (query.page - 1) * query.limit;

    const where = query.search
      ? {
          OR: [
            { email: { contains: query.search, mode: "insensitive" as const } },
            { fullName: { contains: query.search, mode: "insensitive" as const } },
            { username: { contains: query.search, mode: "insensitive" as const } },
          ],
        }
      : {};

    const [users, total] = await Promise.all([
      db.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          fullName: true,
          username: true,
          role: true,
          locale: true,
          profilePictureUrl: true,
          onboardingCompleted: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
        skip: offset,
        take: query.limit,
      }),
      db.user.count({ where }),
    ]);

    return { users, total };
  });

export const updateUserRole = (
  dto: UpdateUserRoleDto
): Effect.Effect<{ id: string; email: string; fullName: string | null; role: string } | null, DatabaseError, Database> =>
  withDb(async (db) => {
    const user = await db.user.update({
      where: { id: dto.userId },
      data: { role: dto.role },
      select: { id: true, email: true, fullName: true, role: true },
    });
    return user;
  });

// ─── Exam Repository ──────────────────────────────────────────────────────────

export const createExam = (
  dto: CreateExamDto
): Effect.Effect<unknown, DatabaseError, Database> =>
  withDb(async (db) => {
    return db.exam.create({
      data: {
        code: dto.code,
        nameTa: dto.nameTa,
        nameEn: dto.nameEn,
        sortOrder: dto.sortOrder,
      },
    });
  });

export const listExams = (): Effect.Effect<unknown[], DatabaseError, Database> =>
  withDb(async (db) => {
    return db.exam.findMany({ orderBy: { sortOrder: "asc" } });
  });

// ─── Subject Repository ───────────────────────────────────────────────────────

export const createSubject = (
  dto: CreateSubjectDto
): Effect.Effect<unknown, DatabaseError, Database> =>
  withDb(async (db) => {
    return db.subject.create({
      data: {
        examId: dto.examId,
        code: dto.code,
        nameTa: dto.nameTa,
        nameEn: dto.nameEn,
        sortOrder: dto.sortOrder,
      },
    });
  });

// ─── Topic Repository ─────────────────────────────────────────────────────────

export const createTopic = (
  dto: CreateTopicDto
): Effect.Effect<unknown, DatabaseError, Database> =>
  withDb(async (db) => {
    return db.topic.create({
      data: {
        subjectId: dto.subjectId,
        code: dto.code,
        nameTa: dto.nameTa,
        nameEn: dto.nameEn,
        sortOrder: dto.sortOrder,
      },
    });
  });

// ─── Creator Repository ───────────────────────────────────────────────────────

export const listPendingCreators = (): Effect.Effect<unknown[], DatabaseError, Database> =>
  withDb(async (db) => {
    return db.creator.findMany({
      where: { status: "pending" },
      include: {
        user: { select: { email: true, fullName: true } },
      },
      orderBy: { createdAt: "asc" },
    });
  });

export const verifyCreator = (
  dto: CreatorVerificationDto,
  adminId: string
): Effect.Effect<unknown, DatabaseError, Database> =>
  withDb(async (db) => {
    return db.creator.update({
      where: { id: dto.creatorId },
      data: {
        status: dto.status,
        verifiedAt: dto.status === "verified" ? new Date() : null,
        verifiedBy: adminId,
      },
    });
  });

// ─── Stats Repository ─────────────────────────────────────────────────────────

export const getSystemStats = (): Effect.Effect<SystemStatsDto, DatabaseError, Database> =>
  withDb(async (db) => {
    const [users, exams, materials, pendingCreators, activeSubscriptions, revenue] =
      await Promise.all([
        db.user.count(),
        db.exam.count(),
        db.material.count({ where: { status: "published" } }),
        db.creator.count({ where: { status: "pending" } }),
        db.subscription.count({ where: { status: "active", expiresAt: { gt: new Date() } } }),
        db.walletTransaction
          .aggregate({ _sum: { amountPaise: true }, where: { type: "purchase" } })
          .then((r) => r._sum.amountPaise ?? 0),
      ]);

    return { users, exams, materials, pendingCreators, activeSubscriptions, totalRevenuePaise: Number(revenue) };
  });

// ─── Questions Repository ─────────────────────────────────────────────────────

// ─── Creator Submissions Repository ─────────────────────────────────────────

export const listCreatorSubmissions = (
  status: string = "review"
): Effect.Effect<unknown[], DatabaseError, Database> =>
  withDb(async (db) => {
    // ContentStatus enum: draft | review | published | rejected | archived
    const validStatus = ["draft", "review", "published", "rejected", "archived"];
    const normalizedStatus = validStatus.includes(status) ? status : "review";
    return db.creatorSubmission.findMany({
      where: { status: normalizedStatus as "draft" | "review" | "published" | "rejected" | "archived" },
      include: {
        creator: {
          include: {
            user: { select: { email: true, fullName: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
  });

export const approveCreatorSubmission = (
  submissionId: string,
  reviewNotes?: string
): Effect.Effect<unknown, DatabaseError, Database> =>
  withDb(async (db) => {
    // Approving = publishing the submission
    return db.creatorSubmission.update({
      where: { id: submissionId },
      data: {
        status: "published",
        reviewNotes: reviewNotes ?? null,
        reviewedAt: new Date(),
      },
    });
  });

// ─── Questions Repository ─────────────────────────────────────────────────────

export const listQuestions = (filters: {
  examId?: string;
  topicId?: string;
  limit?: number;
}): Effect.Effect<unknown[], DatabaseError, Database> =>
  withDb(async (db) => {
    return db.question.findMany({
      where: {
        isActive: true,
        ...(filters.examId ? { examId: filters.examId } : {}),
        ...(filters.topicId ? { topicId: filters.topicId } : {}),
      },
      take: filters.limit ?? 100,
      orderBy: { createdAt: "desc" },
    });
  });
