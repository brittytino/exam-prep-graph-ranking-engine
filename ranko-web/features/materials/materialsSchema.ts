import { Schema as S } from "effect";

export const MaterialKindSchema = S.Literal("pdf", "video", "audio", "note");
export const MaterialStatusSchema = S.Literal("draft", "published", "archived");
export const LanguageModeSchema = S.Literal("ta", "en", "bilingual");

export const MaterialEntitySchema = S.Struct({
  id: S.String,
  topicId: S.String,
  creatorId: S.NullOr(S.String),
  titleTa: S.String,
  titleEn: S.NullOr(S.String),
  summaryTa: S.NullOr(S.String),
  summaryEn: S.NullOr(S.String),
  kind: MaterialKindSchema,
  languageMode: LanguageModeSchema,
  cloudinaryPublicId: S.String,
  isPremium: S.Boolean,
  pricePaise: S.Number,
  previewPages: S.Number,
  totalPages: S.NullOr(S.Number),
  status: MaterialStatusSchema,
  topicNameEn: S.NullOr(S.String),
  topicNameTa: S.NullOr(S.String),
  examNameEn: S.NullOr(S.String),
});

export const ListMaterialsResponseSchema = S.Struct({
  data: S.Array(MaterialEntitySchema),
  total: S.Number,
  page: S.Number,
  limit: S.Number,
  totalPages: S.Number,
});

export const SignedUrlResponseSchema = S.Struct({
  signedUrl: S.String,
  expiresAt: S.String,
});

export type Material = S.Schema.Type<typeof MaterialEntitySchema>;
