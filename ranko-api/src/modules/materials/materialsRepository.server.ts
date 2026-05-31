import { Effect } from "effect";
import { Prisma } from "@prisma/client";
import { Database, withDb } from "@/src/common/prisma.server";
import { DatabaseError } from "@/src/common/errors";
import { MaterialEntityDto, ListMaterialsQueryDto } from "@ranko/shared";

// ─── Raw Prisma row → Domain Entity ───────────────────────────────────────────
interface RawMaterialRow {
  id: string;
  topicId: string;
  creatorId: string | null;
  titleTa: string;
  titleEn: string | null;
  summaryTa: string | null;
  summaryEn: string | null;
  kind: string;
  languageMode: string;
  cloudinaryPublicId: string;
  isPremium: boolean;
  pricePaise: number;
  previewPages: number;
  totalPages: number | null;
  status: string;
  topic: {
    nameTa: string;
    nameEn: string | null;
    subject: {
      exam: {
        nameEn: string | null;
      } | null;
    } | null;
  } | null;
}

const normalizeRow = (row: RawMaterialRow): MaterialEntityDto => ({
  id: row.id,
  topicId: row.topicId,
  creatorId: row.creatorId,
  titleTa: row.titleTa,
  titleEn: row.titleEn,
  summaryTa: row.summaryTa,
  summaryEn: row.summaryEn,
  kind: row.kind as MaterialEntityDto["kind"],
  languageMode: row.languageMode as MaterialEntityDto["languageMode"],
  cloudinaryPublicId: row.cloudinaryPublicId,
  isPremium: row.isPremium,
  pricePaise: row.pricePaise,
  previewPages: row.previewPages,
  totalPages: row.totalPages,
  status: row.status as MaterialEntityDto["status"],
  topicNameTa: row.topic?.nameTa ?? null,
  topicNameEn: row.topic?.nameEn ?? null,
  examNameEn: row.topic?.subject?.exam?.nameEn ?? null,
});

// ─── Repository Functions ─────────────────────────────────────────────────────

export const listMaterials = (
  query: ListMaterialsQueryDto
): Effect.Effect<{ materials: MaterialEntityDto[]; total: number }, DatabaseError, Database> =>
  withDb(async (db) => {
    const offset = (query.page - 1) * query.limit;

    const where: Prisma.MaterialWhereInput = {
      status: "published",
    };
    if (query.topicId !== undefined) where.topicId = query.topicId;
    if (query.kind !== undefined) where.kind = query.kind as Prisma.EnumMaterialKindFilter;
    if (query.examId !== undefined) {
      where.topic = { subject: { examId: query.examId } };
    }

    const [materials, total] = await Promise.all([
      db.material.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: offset,
        take: query.limit,
        include: {
          topic: {
            select: {
              nameTa: true,
              nameEn: true,
              subject: {
                select: {
                  exam: { select: { nameEn: true } },
                },
              },
            },
          },
        },
      }),
      db.material.count({ where }),
    ]);

    return {
      materials: (materials as unknown as RawMaterialRow[]).map(normalizeRow),
      total,
    };
  });

export const getMaterialById = (
  materialId: string
): Effect.Effect<MaterialEntityDto | null, DatabaseError, Database> =>
  withDb(async (db) => {
    const row = await db.material.findFirst({
      where: { id: materialId, status: "published" },
      include: {
        topic: {
          select: {
            nameTa: true,
            nameEn: true,
            subject: {
              select: {
                exam: { select: { nameEn: true } },
              },
            },
          },
        },
      },
    }) as unknown as RawMaterialRow | null;

    return row ? normalizeRow(row) : null;
  });

export const checkUserAccess = (
  userId: string,
  materialId: string
): Effect.Effect<boolean, DatabaseError, Database> =>
  withDb(async (db) => {
    const [purchase, subscription, user, material] = await Promise.all([
      db.purchase.findFirst({
        where: { userId, itemType: "material", itemId: materialId, status: "paid" },
        select: { id: true },
      }),
      db.subscription.findFirst({
        where: { userId, status: "active", expiresAt: { gt: new Date() } },
        select: { id: true },
      }),
      db.user.findUnique({
        where: { id: userId },
        select: { role: true },
      }),
      db.material.findUnique({
        where: { id: materialId },
        select: { creatorId: true },
      }),
    ]);

    if (user?.role === "admin" || material?.creatorId === userId) {
      return true;
    }

    return !!(purchase ?? subscription);
  });

export const logMaterialAccess = (
  userId: string,
  materialId: string,
  expiresAt: Date,
  watermarkText: string
): Effect.Effect<void, DatabaseError, Database> =>
  withDb(async (db) => {
    await db.materialAccessLog.create({
      data: { userId, materialId, signedUrlExpiresAt: expiresAt, watermarkText },
    });
  });

export const getUserEmail = (
  userId: string
): Effect.Effect<string | null, DatabaseError, Database> =>
  withDb(async (db) => {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { email: true },
    });
    return user?.email ?? null;
  });
