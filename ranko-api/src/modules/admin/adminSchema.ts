import { Schema } from "@effect/schema";

// ─── User Management ──────────────────────────────────────────────────────────
export const UserRoleSchema = Schema.Union(
  Schema.Literal("student"),
  Schema.Literal("creator"),
  Schema.Literal("admin")
);

export const ListUsersQuerySchema = Schema.Struct({
  page: Schema.optionalWith(Schema.Number.pipe(Schema.int(), Schema.positive()), { default: () => 1 }),
  limit: Schema.optionalWith(Schema.Number.pipe(Schema.int(), Schema.between(1, 100)), { default: () => 20 }),
  search: Schema.optional(Schema.String),
});

export type ListUsersQueryDto = Schema.Schema.Type<typeof ListUsersQuerySchema>;

export const UpdateUserRoleSchema = Schema.Struct({
  userId: Schema.UUID,
  role: UserRoleSchema,
});

export type UpdateUserRoleDto = Schema.Schema.Type<typeof UpdateUserRoleSchema>;

// ─── Exam Management ──────────────────────────────────────────────────────────
export const CreateExamSchema = Schema.Struct({
  code: Schema.String.pipe(Schema.minLength(2), Schema.maxLength(20)),
  nameTa: Schema.String.pipe(Schema.nonEmptyString()),
  nameEn: Schema.String.pipe(Schema.nonEmptyString()),
  sortOrder: Schema.optionalWith(Schema.Number.pipe(Schema.int(), Schema.greaterThanOrEqualTo(0)), { default: () => 0 }),
});

export type CreateExamDto = Schema.Schema.Type<typeof CreateExamSchema>;

// ─── Subject Management ───────────────────────────────────────────────────────
export const CreateSubjectSchema = Schema.Struct({
  examId: Schema.UUID,
  code: Schema.String.pipe(Schema.minLength(2), Schema.maxLength(30)),
  nameTa: Schema.String.pipe(Schema.minLength(2)),
  nameEn: Schema.String.pipe(Schema.minLength(2)),
  sortOrder: Schema.optionalWith(Schema.Number.pipe(Schema.int(), Schema.greaterThanOrEqualTo(0)), { default: () => 0 }),
});

export type CreateSubjectDto = Schema.Schema.Type<typeof CreateSubjectSchema>;

// ─── Topic Management ─────────────────────────────────────────────────────────
export const CreateTopicSchema = Schema.Struct({
  subjectId: Schema.UUID,
  code: Schema.String.pipe(Schema.minLength(2), Schema.maxLength(30)),
  nameTa: Schema.String.pipe(Schema.minLength(2)),
  nameEn: Schema.String.pipe(Schema.minLength(2)),
  sortOrder: Schema.optionalWith(Schema.Number.pipe(Schema.int(), Schema.greaterThanOrEqualTo(0)), { default: () => 0 }),
});

export type CreateTopicDto = Schema.Schema.Type<typeof CreateTopicSchema>;

// ─── Creator Verification ─────────────────────────────────────────────────────
export const CreatorVerificationSchema = Schema.Struct({
  creatorId: Schema.UUID,
  status: Schema.Union(Schema.Literal("verified"), Schema.Literal("rejected")),
  reason: Schema.optional(Schema.String),
});

export type CreatorVerificationDto = Schema.Schema.Type<typeof CreatorVerificationSchema>;

// ─── System Stats ─────────────────────────────────────────────────────────────
export const SystemStatsSchema = Schema.Struct({
  users: Schema.Number,
  exams: Schema.Number,
  materials: Schema.Number,
  totalRevenuePaise: Schema.Number,
  pendingCreators: Schema.Number,
  activeSubscriptions: Schema.Number,
});

export type SystemStatsDto = Schema.Schema.Type<typeof SystemStatsSchema>;
