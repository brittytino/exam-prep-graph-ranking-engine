import { Effect } from "effect";
import { Prisma, DifficultyLevel, LanguageMode } from "@prisma/client";
import { Database, withDb } from "@/src/common/prisma.server";
import { DatabaseError } from "@/src/common/errors";

// ─── Domain Types ─────────────────────────────────────────────────────────────

export interface ExamEntity {
  readonly id: string;
  readonly code: string;
  readonly nameTa: string;
  readonly nameEn: string | null;
  readonly sortOrder: number;
  readonly isActive: boolean;
}

export interface SubjectEntity {
  readonly id: string;
  readonly examId: string;
  readonly code: string;
  readonly nameTa: string;
  readonly nameEn: string | null;
  readonly sortOrder: number;
}

export interface TopicEntity {
  readonly id: string;
  readonly subjectId: string;
  readonly code: string;
  readonly nameTa: string;
  readonly nameEn: string | null;
  readonly sortOrder: number;
}

export interface ExamHierarchyEntity extends ExamEntity {
  readonly subjects: Array<SubjectEntity & { readonly topics: TopicEntity[] }>;
}

export interface CreateSubjectInput {
  readonly examId: string;
  readonly code: string;
  readonly nameTa: string;
  readonly nameEn: string;
  readonly sortOrder: number;
}

export interface CreateTopicInput {
  readonly subjectId: string;
  readonly code: string;
  readonly nameTa: string;
  readonly nameEn: string;
  readonly sortOrder: number;
}

export interface CreateQuestionInput {
  readonly topicId: string;
  readonly examId: string;
  readonly difficulty: string;
  readonly languageMode: string;
  readonly questionTa: string;
  readonly questionEn: string | null;
  readonly optionsTa: string[];
  readonly optionsEn: string[] | null;
  readonly answerIndex: number;
  readonly explanationTa: string | null;
  readonly explanationEn: string | null;
  readonly marks: number;
  readonly negativeMarks: number;
  readonly isPyq: boolean;
  readonly pyqYear: number | null;
}

// ─── Row mappers ──────────────────────────────────────────────────────────────

const mapExam = (row: {
  id: string; code: string; nameTa: string; nameEn: string | null;
  sortOrder: number; isActive: boolean;
}): ExamEntity => ({
  id: row.id, code: row.code, nameTa: row.nameTa, nameEn: row.nameEn,
  sortOrder: row.sortOrder, isActive: row.isActive,
});

const mapSubject = (row: {
  id: string; examId: string; code: string; nameTa: string; nameEn: string | null; sortOrder: number;
}): SubjectEntity => ({
  id: row.id, examId: row.examId, code: row.code, nameTa: row.nameTa,
  nameEn: row.nameEn, sortOrder: row.sortOrder,
});

const mapTopic = (row: {
  id: string; subjectId: string; code: string; nameTa: string; nameEn: string | null; sortOrder: number;
}): TopicEntity => ({
  id: row.id, subjectId: row.subjectId, code: row.code, nameTa: row.nameTa,
  nameEn: row.nameEn, sortOrder: row.sortOrder,
});

// ─── Repository Functions ─────────────────────────────────────────────────────

export const listExams = (): Effect.Effect<ExamEntity[], DatabaseError, Database> =>
  withDb(async (db) => {
    const rows = await db.exam.findMany({
      where: { isActive: true },
      select: { id: true, code: true, nameTa: true, nameEn: true, sortOrder: true, isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    return rows.map(mapExam);
  });

export const getExamById = (examId: string): Effect.Effect<ExamEntity | null, DatabaseError, Database> =>
  withDb(async (db) => {
    const row = await db.exam.findUnique({
      where: { id: examId },
      select: { id: true, code: true, nameTa: true, nameEn: true, sortOrder: true, isActive: true },
    });
    return row ? mapExam(row) : null;
  });

export const getUserTargetExams = (userId: string): Effect.Effect<ExamEntity[], DatabaseError, Database> =>
  withDb(async (db) => {
    const rows = await db.userTargetExam.findMany({
      where: { userId },
      include: {
        exam: {
          select: { id: true, code: true, nameTa: true, nameEn: true, sortOrder: true, isActive: true },
        },
      },
      orderBy: { exam: { sortOrder: "asc" } },
    });
    return rows.map((r) => mapExam(r.exam));
  });

export const getExamHierarchy = (examId: string): Effect.Effect<ExamHierarchyEntity | null, DatabaseError, Database> =>
  withDb(async (db) => {
    const exam = await db.exam.findUnique({
      where: { id: examId },
      select: {
        id: true, code: true, nameTa: true, nameEn: true, sortOrder: true, isActive: true,
        subjects: {
          where: { isActive: true },
          select: {
            id: true, examId: true, code: true, nameTa: true, nameEn: true, sortOrder: true,
            topics: {
              where: { isActive: true },
              select: { id: true, subjectId: true, code: true, nameTa: true, nameEn: true, sortOrder: true },
              orderBy: { sortOrder: "asc" },
            },
          },
          orderBy: { sortOrder: "asc" },
        },
      },
    });
    if (!exam) return null;
    return {
      ...mapExam(exam),
      subjects: exam.subjects.map((s) => ({
        ...mapSubject(s),
        topics: s.topics.map(mapTopic),
      })),
    };
  });

export const createSubject = (data: CreateSubjectInput): Effect.Effect<SubjectEntity, DatabaseError, Database> =>
  withDb(async (db) => {
    const row = await db.subject.create({
      data: {
        examId: data.examId,
        code: data.code,
        nameTa: data.nameTa,
        nameEn: data.nameEn,
        sortOrder: data.sortOrder,
      },
      select: { id: true, examId: true, code: true, nameTa: true, nameEn: true, sortOrder: true },
    });
    return mapSubject(row);
  });

export const createTopic = (data: CreateTopicInput): Effect.Effect<TopicEntity, DatabaseError, Database> =>
  withDb(async (db) => {
    const row = await db.topic.create({
      data: {
        subjectId: data.subjectId,
        code: data.code,
        nameTa: data.nameTa,
        nameEn: data.nameEn,
        sortOrder: data.sortOrder,
      },
      select: { id: true, subjectId: true, code: true, nameTa: true, nameEn: true, sortOrder: true },
    });
    return mapTopic(row);
  });

export const createQuestion = (data: CreateQuestionInput): Effect.Effect<{ id: string }, DatabaseError, Database> =>
  withDb(async (db) => {
    const row = await db.question.create({
      data: {
        topicId: data.topicId,
        examId: data.examId,
        difficulty: data.difficulty as DifficultyLevel,
        languageMode: data.languageMode as LanguageMode,
        questionTa: data.questionTa,
        questionEn: data.questionEn,
        optionsTa: data.optionsTa,
        optionsEn: data.optionsEn ?? [],
        answerIndex: data.answerIndex,
        explanationTa: data.explanationTa,
        explanationEn: data.explanationEn,
        marks: data.marks,
        negativeMarks: data.negativeMarks,
        isPyq: data.isPyq,
        pyqYear: data.pyqYear,
      },
      select: { id: true },
    });
    return { id: row.id };
  });

export const listPricingPlans = (): Effect.Effect<unknown[], DatabaseError, Database> =>
  withDb(async (db) => {
    return db.pricingPlan.findMany({ orderBy: { amountPaise: "asc" } });
  });

export const createExam = (data: {
  code: string; nameTa: string; nameEn: string; sortOrder: number;
}): Effect.Effect<ExamEntity, DatabaseError, Database> =>
  withDb(async (db) => {
    const row = await db.exam.create({
      data: { code: data.code, nameTa: data.nameTa, nameEn: data.nameEn, sortOrder: data.sortOrder },
      select: { id: true, code: true, nameTa: true, nameEn: true, sortOrder: true, isActive: true },
    });
    return mapExam(row);
  });
