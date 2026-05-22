import { z } from "zod";

export const ListUsersQuerySchema = z.object({
  page: z.number().optional(),
  limit: z.number().optional(),
  search: z.string().optional(),
});

export const UserRoleEnum = z.enum(["user", "creator", "admin"]);

export const UpdateUserRoleSchema = z.object({
  userId: z.string(),
  role: UserRoleEnum,
});

export const CreateExamSchema = z.object({
  nameEn: z.string(),
  nameTa: z.string().optional(),
  descriptionEn: z.string().optional(),
  descriptionTa: z.string().optional(),
  isActive: z.boolean().optional(),
  orderIndex: z.number().optional(),
});

export const CreateSubjectSchema = z.object({
  examId: z.string(),
  nameEn: z.string(),
  nameTa: z.string().optional(),
  descriptionEn: z.string().optional(),
  descriptionTa: z.string().optional(),
  iconUrl: z.string().optional(),
  orderIndex: z.number().optional(),
});

export const CreateTopicSchema = z.object({
  subjectId: z.string(),
  nameEn: z.string(),
  nameTa: z.string().optional(),
  descriptionEn: z.string().optional(),
  descriptionTa: z.string().optional(),
  orderIndex: z.number().optional(),
});

export const CreatorVerificationSchema = z.object({
  creatorId: z.string(),
  status: z.enum(["approved", "rejected", "suspended"]),
  rejectionReason: z.string().optional(),
});
