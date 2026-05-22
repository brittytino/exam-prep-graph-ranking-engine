import { Effect, ManagedRuntime } from "effect";
import { Schema } from "@effect/schema";
import { NextRequest } from "next/server";
import { DatabaseLive, Database } from "@/src/common/prisma.server";
import { DatabaseError } from "@/src/common/errors";
import { ok, fail } from "@/src/common/http";
import * as Repo from "./academicRepository.server";
import { AcademicNotFoundError } from "./academicErrors";

const AcademicRuntime = ManagedRuntime.make(DatabaseLive);

// ─── Request Schemas ──────────────────────────────────────────────────────────

const CreateSubjectBodySchema = Schema.Struct({
  examId: Schema.UUID,
  code: Schema.String.pipe(Schema.minLength(2), Schema.maxLength(30)),
  nameTa: Schema.String.pipe(Schema.minLength(2)),
  nameEn: Schema.String.pipe(Schema.minLength(2)),
  sortOrder: Schema.optionalWith(Schema.Number.pipe(Schema.int(), Schema.greaterThanOrEqualTo(0)), { default: () => 0 }),
});

const CreateTopicBodySchema = Schema.Struct({
  subjectId: Schema.UUID,
  code: Schema.String.pipe(Schema.minLength(2), Schema.maxLength(30)),
  nameTa: Schema.String.pipe(Schema.minLength(2)),
  nameEn: Schema.String.pipe(Schema.minLength(2)),
  sortOrder: Schema.optionalWith(Schema.Number.pipe(Schema.int(), Schema.greaterThanOrEqualTo(0)), { default: () => 0 }),
});

const CreateExamBodySchema = Schema.Struct({
  code: Schema.String.pipe(Schema.minLength(2), Schema.maxLength(20)),
  nameTa: Schema.String.pipe(Schema.nonEmptyString()),
  nameEn: Schema.String.pipe(Schema.nonEmptyString()),
  sortOrder: Schema.optionalWith(Schema.Number.pipe(Schema.int(), Schema.greaterThanOrEqualTo(0)), { default: () => 0 }),
});

// ─── Error mapper ─────────────────────────────────────────────────────────────

const mapError = (e: { _tag: string; message?: string; details?: unknown }) => {
  switch (e._tag) {
    case "AcademicNotFoundError":
      return Effect.succeed(fail(e.message ?? "Not found", 404, "NOT_FOUND"));
    case "AcademicValidationError":
      return Effect.succeed(fail(e.message ?? "Validation error", 400, "VALIDATION_ERROR", e.details));
    case "DatabaseError":
      return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", e.details));
    default:
      return Effect.succeed(fail("Internal server error", 500, "INTERNAL_ERROR"));
  }
};

export class AcademicController {
  // ─── Exams ──────────────────────────────────────────────────────────────────

  static async listExams() {
    return AcademicRuntime.runPromise(
      Repo.listExams().pipe(
        Effect.map((exams) => ok({ exams })),
        Effect.catchAll(mapError)
      )
    );
  }

  static async getExamHierarchy(examId: string) {
    return AcademicRuntime.runPromise(
      Repo.getExamHierarchy(examId).pipe(
        Effect.flatMap((hierarchy) =>
          hierarchy
            ? Effect.succeed(ok({ hierarchy }))
            : Effect.succeed(fail("Exam not found", 404, "NOT_FOUND"))
        ),
        Effect.catchAll(mapError)
      )
    );
  }

  static async createExam(request: NextRequest) {
    try {
      const body = await request.json() as unknown;
      const decoded = Schema.decodeUnknownEither(CreateExamBodySchema)(body);
      if (decoded._tag === "Left") {
        return fail("Invalid exam data", 400, "VALIDATION_ERROR", decoded.left.message);
      }
      const dto = decoded.right;
      return AcademicRuntime.runPromise(
        Repo.createExam(dto).pipe(
          Effect.map((exam) => ok(exam, 201)),
          Effect.catchAll(mapError)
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
      const decoded = Schema.decodeUnknownEither(CreateSubjectBodySchema)(body);
      if (decoded._tag === "Left") {
        return fail("Invalid subject data", 400, "VALIDATION_ERROR", decoded.left.message);
      }
      const dto = decoded.right;
      return AcademicRuntime.runPromise(
        Repo.createSubject(dto).pipe(
          Effect.map((subject) => ok(subject, 201)),
          Effect.catchAll(mapError)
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
      const decoded = Schema.decodeUnknownEither(CreateTopicBodySchema)(body);
      if (decoded._tag === "Left") {
        return fail("Invalid topic data", 400, "VALIDATION_ERROR", decoded.left.message);
      }
      const dto = decoded.right;
      return AcademicRuntime.runPromise(
        Repo.createTopic(dto).pipe(
          Effect.map((topic) => ok(topic, 201)),
          Effect.catchAll(mapError)
        )
      );
    } catch {
      return fail("Invalid JSON body", 400, "VALIDATION_ERROR");
    }
  }

  // ─── Pricing Plans ──────────────────────────────────────────────────────────

  static async listPricingPlans() {
    return AcademicRuntime.runPromise(
      Repo.listPricingPlans().pipe(
        Effect.map((plans) => ok({ plans })),
        Effect.catchAll(mapError)
      )
    );
  }

  // ─── User Target Exams ───────────────────────────────────────────────────────

  static async getUserTargetExams(userId: string) {
    return AcademicRuntime.runPromise(
      Repo.getUserTargetExams(userId).pipe(
        Effect.map((exams) => ok({ exams })),
        Effect.catchAll(mapError)
      )
    );
  }
}
