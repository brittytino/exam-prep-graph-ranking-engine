import { Effect, Layer, ManagedRuntime } from "effect";
import { Schema } from "@effect/schema";
import { NextRequest } from "next/server";
import { DatabaseLive } from "@/src/common/prisma.server";
import { ok, fail } from "@/src/common/http";
import * as AdminService from "./adminService.server";
import {
  ListUsersQuerySchema,
  UpdateUserRoleSchema,
  CreateExamSchema,
  CreateSubjectSchema,
  CreateTopicSchema,
  CreatorVerificationSchema,
} from "@qubra/shared";

const AdminRuntime = ManagedRuntime.make(DatabaseLive);

// ─── Common error mapper ──────────────────────────────────────────────────────
const mapAdminError = (e: { _tag: string; message?: string; details?: unknown }) => {
  switch (e._tag) {
    case "AdminNotFoundError":
      return Effect.succeed(fail(e.message ?? "Not found", 404, "NOT_FOUND"));
    case "AdminValidationError":
      return Effect.succeed(fail(e.message ?? "Validation error", 400, "VALIDATION_ERROR", e.details));
    case "AdminConflictError":
      return Effect.succeed(fail(e.message ?? "Conflict", 409, "CONFLICT", e.details));
    case "DatabaseError":
      return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", e.details));
    default:
      return Effect.succeed(fail("Internal server error", 500, "INTERNAL_ERROR"));
  }
};

export class AdminController {
  // ─── Users ──────────────────────────────────────────────────────────────────

  static async listUsers(request: NextRequest) {
    const { searchParams } = request.nextUrl;
    const rawQuery = {
      page: searchParams.has("page") ? Number(searchParams.get("page")) : undefined,
      limit: searchParams.has("limit") ? Number(searchParams.get("limit")) : undefined,
      search: searchParams.get("search") ?? undefined,
    };
    const decoded = Schema.decodeUnknownEither(ListUsersQuerySchema)(rawQuery);
    if (decoded._tag === "Left") {
      return fail("Invalid query", 400, "VALIDATION_ERROR", decoded.left.message);
    }
    return AdminRuntime.runPromise(
      AdminService.listUsersEffect(decoded.right).pipe(
        Effect.map((data) => ok(data)),
        Effect.catchAll(mapAdminError)
      )
    );
  }

  static async updateUserRole(request: NextRequest) {
    try {
      const body = await request.json() as unknown;
      const decoded = Schema.decodeUnknownEither(UpdateUserRoleSchema)(body);
      if (decoded._tag === "Left") {
        return fail("Invalid request body", 400, "VALIDATION_ERROR", decoded.left.message);
      }
      const dto = decoded.right;
      return AdminRuntime.runPromise(
        AdminService.updateUserRoleEffect(dto).pipe(
          Effect.map((user) => ok(user)),
          Effect.catchAll(mapAdminError)
        )
      );
    } catch {
      return fail("Invalid JSON body", 400, "VALIDATION_ERROR");
    }
  }

  // ─── Exams ──────────────────────────────────────────────────────────────────

  static async listExams() {
    return AdminRuntime.runPromise(
      AdminService.listExamsEffect().pipe(
        Effect.map((exams) => ok(exams)),
        Effect.catchAll(mapAdminError)
      )
    );
  }

  static async createExam(request: NextRequest) {
    try {
      const body = await request.json() as unknown;
      const decoded = Schema.decodeUnknownEither(CreateExamSchema)(body);
      if (decoded._tag === "Left") {
        return fail("Invalid exam data", 400, "VALIDATION_ERROR", decoded.left.message);
      }
      const dto = decoded.right;
      return AdminRuntime.runPromise(
        AdminService.createExamEffect(dto).pipe(
          Effect.map((exam) => ok(exam, 201)),
          Effect.catchAll(mapAdminError)
        )
      );
    } catch {
      return fail("Invalid JSON body", 400, "VALIDATION_ERROR");
    }
  }

  // ─── Subjects ───────────────────────────────────────────────────────────────

  static async createSubject(request: NextRequest) {
    try {
      const body = await request.json() as unknown;
      const decoded = Schema.decodeUnknownEither(CreateSubjectSchema)(body);
      if (decoded._tag === "Left") {
        return fail("Invalid subject data", 400, "VALIDATION_ERROR", decoded.left.message);
      }
      const dto = decoded.right;
      return AdminRuntime.runPromise(
        AdminService.createSubjectEffect(dto).pipe(
          Effect.map((subject) => ok(subject, 201)),
          Effect.catchAll(mapAdminError)
        )
      );
    } catch {
      return fail("Invalid JSON body", 400, "VALIDATION_ERROR");
    }
  }

  // ─── Topics ─────────────────────────────────────────────────────────────────

  static async createTopic(request: NextRequest) {
    try {
      const body = await request.json() as unknown;
      const decoded = Schema.decodeUnknownEither(CreateTopicSchema)(body);
      if (decoded._tag === "Left") {
        return fail("Invalid topic data", 400, "VALIDATION_ERROR", decoded.left.message);
      }
      const dto = decoded.right;
      return AdminRuntime.runPromise(
        AdminService.createTopicEffect(dto).pipe(
          Effect.map((topic) => ok(topic, 201)),
          Effect.catchAll(mapAdminError)
        )
      );
    } catch {
      return fail("Invalid JSON body", 400, "VALIDATION_ERROR");
    }
  }

  // ─── Creators ───────────────────────────────────────────────────────────────

  static async listPendingCreators() {
    return AdminRuntime.runPromise(
      AdminService.listPendingCreatorsEffect().pipe(
        Effect.map((creators) => ok(creators)),
        Effect.catchAll(mapAdminError)
      )
    );
  }

  static async verifyCreator(request: NextRequest, adminId: string) {
    try {
      const body = await request.json() as unknown;
      const decoded = Schema.decodeUnknownEither(CreatorVerificationSchema)(body);
      if (decoded._tag === "Left") {
        return fail("Invalid verification data", 400, "VALIDATION_ERROR", decoded.left.message);
      }
      const dto = decoded.right;
      return AdminRuntime.runPromise(
        AdminService.verifyCreatorEffect(dto, adminId).pipe(
          Effect.map((creator) => ok(creator)),
          Effect.catchAll(mapAdminError)
        )
      );
    } catch {
      return fail("Invalid JSON body", 400, "VALIDATION_ERROR");
    }
  }

  // ─── Stats ──────────────────────────────────────────────────────────────────

  static async getSystemStats() {
    return AdminRuntime.runPromise(
      AdminService.getSystemStatsEffect().pipe(
        Effect.map((stats) => ok(stats)),
        Effect.catchAll(mapAdminError)
      )
    );
  }

  static async getAnalytics() {
    return AdminRuntime.runPromise(
      AdminService.getAnalyticsEffect().pipe(
        Effect.map((data) => ok(data)),
        Effect.catchAll(mapAdminError)
      )
    );
  }

  static async getReports() {
    return AdminRuntime.runPromise(
      AdminService.getReportsEffect().pipe(
        Effect.map((data) => ok(data)),
        Effect.catchAll(mapAdminError)
      )
    );
  }

  static async listTransactions() {
    return AdminRuntime.runPromise(
      AdminService.listTransactionsEffect().pipe(
        Effect.map((data) => ok(data)),
        Effect.catchAll(mapAdminError)
      )
    );
  }

  static async listNotifications() {
    return AdminRuntime.runPromise(
      AdminService.listNotificationsEffect().pipe(
        Effect.map((data) => ok(data)),
        Effect.catchAll(mapAdminError)
      )
    );
  }

  // ─── Questions ──────────────────────────────────────────────────────────────

  static async listQuestions(request: NextRequest) {
    const { searchParams } = request.nextUrl;
    const examIdVal = searchParams.get("examId");
    const topicIdVal = searchParams.get("topicId");
    const filters: { examId?: string; topicId?: string; limit?: number } = {};
    if (examIdVal !== null) filters.examId = examIdVal;
    if (topicIdVal !== null) filters.topicId = topicIdVal;
    if (searchParams.has("limit")) filters.limit = Number(searchParams.get("limit"));
    return AdminRuntime.runPromise(
      AdminService.listQuestionsEffect(filters).pipe(
        Effect.map((questions) => ok(questions)),
        Effect.catchAll(mapAdminError)
      )
    );
  }

  // ─── Creator Submissions ─────────────────────────────────────────────────────

  static async listCreatorSubmissions(status?: string) {
    return AdminRuntime.runPromise(
      AdminService.listCreatorSubmissionsEffect(status).pipe(
        Effect.map((submissions) => ok(submissions)),
        Effect.catchAll(mapAdminError)
      )
    );
  }

  static async approveCreatorSubmission(request: NextRequest, submissionId: string) {
    try {
      const body = await request.json() as { reviewNotes?: string };
      return AdminRuntime.runPromise(
        AdminService.approveCreatorSubmissionEffect(submissionId, body.reviewNotes).pipe(
          Effect.map((result) => ok(result)),
          Effect.catchAll(mapAdminError)
        )
      );
    } catch {
      return AdminRuntime.runPromise(
        AdminService.approveCreatorSubmissionEffect(submissionId).pipe(
          Effect.map((result) => ok(result)),
          Effect.catchAll(mapAdminError)
        )
      );
    }
  }
}
