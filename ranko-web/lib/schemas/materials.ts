import { z } from "zod";

export const MaterialKindSchema = z.enum(["pdf", "video", "audio", "note"]);
export const MaterialStatusSchema = z.enum(["draft", "published", "archived"]);
export const LanguageModeSchema = z.enum(["ta", "en", "bilingual"]);

export const MaterialEntitySchema = z.object({
  id: z.string(),
  topicId: z.string(),
  creatorId: z.string().nullable(),
  titleTa: z.string(),
  titleEn: z.string().nullable(),
  summaryTa: z.string().nullable(),
  summaryEn: z.string().nullable(),
  kind: MaterialKindSchema,
  languageMode: LanguageModeSchema,
  cloudinaryPublicId: z.string(),
  isPremium: z.boolean(),
  pricePaise: z.number(),
  previewPages: z.number(),
  totalPages: z.number().nullable(),
  status: MaterialStatusSchema,
  topicNameEn: z.string().nullable(),
  topicNameTa: z.string().nullable(),
  examNameEn: z.string().nullable(),
});

export const ListMaterialsResponseSchema = z.object({
  data: z.array(MaterialEntitySchema),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
});

export const SignedUrlResponseSchema = z.object({
  signedUrl: z.string(),
  expiresAt: z.string(),
});

export type Material = z.infer<typeof MaterialEntitySchema>;
