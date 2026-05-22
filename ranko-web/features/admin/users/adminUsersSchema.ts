import { Schema } from "effect";
import { UserSchema } from "../../auth/authSchema";

export const ListUsersQuerySchema = Schema.Struct({
  page: Schema.optionalWith(Schema.Number, { default: () => 1 }),
  limit: Schema.optionalWith(Schema.Number, { default: () => 50 }),
  search: Schema.optional(Schema.String),
});

export type ListUsersQuery = Schema.Schema.Type<typeof ListUsersQuerySchema>;

// Backend could return a paginated response or a direct array
export const ListUsersResponseSchema = Schema.Struct({
  users: Schema.Array(UserSchema),
  total: Schema.optional(Schema.Number),
});

export const UpdateUserRoleSchema = Schema.Struct({
  userId: Schema.String,
  role: Schema.Literal("user", "creator", "admin"),
});

export type UpdateUserRoleDto = Schema.Schema.Type<typeof UpdateUserRoleSchema>;

export const AdminSuccessResponseSchema = Schema.Struct({
  isEmailVerified: Schema.Boolean,
  onboardingStep: Schema.Number,
  createdAt: Schema.String,
  lastLoginAt: Schema.optional(Schema.String),
  isActive: Schema.optional(Schema.Boolean),
});
