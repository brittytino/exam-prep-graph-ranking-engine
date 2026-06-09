import { Schema } from "@effect/schema";

// ─── Enums (mirrors Prisma enums) ─────────────────────────────────────────────
export const MaterialKindSchema = Schema.Union(
  Schema.Literal("pdf"),
  Schema.Literal("video"),
  Schema.Literal("audio"),
  Schema.Literal("note")
);

export const MaterialStatusSchema = Schema.Union(
  Schema.Literal("draft"),
  Schema.Literal("published"),
  Schema.Literal("archived")
);

export const LanguageModeSchema = Schema.Union(
  Schema.Literal("ta"),
  Schema.Literal("en"),
  Schema.Literal("bilingual")
);

// ─── Query DTOs ───────────────────────────────────────────────────────────────
export const ListMaterialsQuerySchema = Schema.Struct({
  examId: Schema.optional(Schema.String),
  topicId: Schema.optional(Schema.String),
  kind: Schema.optional(MaterialKindSchema),
  page: Schema.optionalWith(Schema.Number.pipe(Schema.int(), Schema.positive()), { default: () => 1 }),
  limit: Schema.optionalWith(Schema.Number.pipe(Schema.int(), Schema.between(1, 100)), { default: () => 20 }),
});

export type ListMaterialsQueryDto = Schema.Schema.Type<typeof ListMaterialsQuerySchema>;

// ─── Domain Entity ────────────────────────────────────────────────────────────
export const MaterialEntitySchema = Schema.Struct({
  id: Schema.String,
  topicId: Schema.String,
  creatorId: Schema.NullOr(Schema.String),
  titleTa: Schema.String,
  titleEn: Schema.NullOr(Schema.String),
  summaryTa: Schema.NullOr(Schema.String),
  summaryEn: Schema.NullOr(Schema.String),
  kind: MaterialKindSchema,
  languageMode: LanguageModeSchema,
  cloudinaryPublicId: Schema.String,
  isPremium: Schema.Boolean,
  pricePaise: Schema.Number,
  previewPages: Schema.Number,
  totalPages: Schema.NullOr(Schema.Number),
  status: MaterialStatusSchema,
  topicNameEn: Schema.NullOr(Schema.String),
  topicNameTa: Schema.NullOr(Schema.String),
  examNameEn: Schema.NullOr(Schema.String),
});

export type MaterialEntityDto = Schema.Schema.Type<typeof MaterialEntitySchema>;

// ─── Signed URL Response ──────────────────────────────────────────────────────
export const SignedUrlResponseSchema = Schema.Struct({
  signedUrl: Schema.String,
  expiresAt: Schema.String,
});

export type SignedUrlResponseDto = Schema.Schema.Type<typeof SignedUrlResponseSchema>;
