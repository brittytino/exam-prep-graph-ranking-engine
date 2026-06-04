import { Effect } from "effect";
import { Database } from "@/src/common/prisma.server";
import { DatabaseError } from "@/src/common/errors";
import { AdminNotFoundError } from "./adminErrors";
import * as Repo from "./adminRepository.server";
import {
  ListUsersQueryDto,
  UpdateUserRoleDto,
  CreateExamDto,
  CreateSubjectDto,
  CreateTopicDto,
  CreatorVerificationDto,
  SystemStatsDto,
} from "@qubra/shared";

// ─── Users ────────────────────────────────────────────────────────────────────

export const listUsersEffect = (
  query: ListUsersQueryDto
): Effect.Effect<{ users: unknown[]; pagination: { page: number; limit: number; total: number; pages: number } }, DatabaseError, Database> =>
  Effect.gen(function* () {
    const { users, total } = yield* Repo.listUsers(query);
    return {
      users,
      pagination: { page: query.page, limit: query.limit, total, pages: Math.ceil(total / query.limit) },
    };
  });

export const updateUserRoleEffect = (
  dto: UpdateUserRoleDto
): Effect.Effect<unknown, DatabaseError | AdminNotFoundError, Database> =>
  Effect.gen(function* () {
    const user = yield* Repo.updateUserRole(dto);
    if (!user) {
      return yield* Effect.fail(new AdminNotFoundError({ message: "User not found" }));
    }
    return user;
  });

// ─── Exams ────────────────────────────────────────────────────────────────────

export const createExamEffect = (
  dto: CreateExamDto
): Effect.Effect<unknown, DatabaseError, Database> =>
  Repo.createExam(dto);

export const listExamsEffect = (): Effect.Effect<unknown[], DatabaseError, Database> =>
  Repo.listExams();

// ─── Subjects ─────────────────────────────────────────────────────────────────

export const createSubjectEffect = (
  dto: CreateSubjectDto
): Effect.Effect<unknown, DatabaseError, Database> =>
  Repo.createSubject(dto);

// ─── Topics ───────────────────────────────────────────────────────────────────

export const createTopicEffect = (
  dto: CreateTopicDto
): Effect.Effect<unknown, DatabaseError, Database> =>
  Repo.createTopic(dto);

// ─── Creators ─────────────────────────────────────────────────────────────────

export const listPendingCreatorsEffect = (): Effect.Effect<unknown[], DatabaseError, Database> =>
  Repo.listPendingCreators();

export const verifyCreatorEffect = (
  dto: CreatorVerificationDto,
  adminId: string
): Effect.Effect<unknown, DatabaseError | AdminNotFoundError, Database> =>
  Effect.gen(function* () {
    return yield* Repo.verifyCreator(dto, adminId);
  });

export const getSystemStatsEffect = () =>
  Repo.getSystemStats();

export const getAnalyticsEffect = () =>
  Repo.getAnalytics();

export const getReportsEffect = () =>
  Repo.getReports();

export const listTransactionsEffect = () =>
  Repo.listTransactions();

export const listNotificationsEffect = () =>
  Repo.listNotifications();

// ─── Questions ────────────────────────────────────────────────────────────────

export const listQuestionsEffect = (filters: {
  examId?: string;
  topicId?: string;
  limit?: number;
}): Effect.Effect<unknown[], DatabaseError, Database> =>
  Repo.listQuestions(filters);

// ─── Creator Submissions ─────────────────────────────────────────────────────

export const listCreatorSubmissionsEffect = (
  status: string = "review"
): Effect.Effect<unknown[], DatabaseError, Database> =>
  Repo.listCreatorSubmissions(status);

export const approveCreatorSubmissionEffect = (
  submissionId: string,
  reviewNotes?: string
): Effect.Effect<unknown, DatabaseError | AdminNotFoundError, Database> =>
  Effect.gen(function* () {
    return yield* Repo.approveCreatorSubmission(submissionId, reviewNotes);
  });
