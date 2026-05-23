import { Schema as S } from "effect";

export const AdminReportsResponseSchema = S.Struct({
  reportsOverviewData: S.Array(S.Struct({
    name: S.String,
    generated: S.Number,
    downloads: S.Number,
    users: S.Number,
    scheduled: S.Number,
  })),
  formatData: S.Array(S.Struct({
    name: S.String,
    value: S.Number,
    color: S.String,
  })),
  customReports: S.Array(S.Struct({
    name: S.String,
    type: S.String,
    format: S.String,
    date: S.String,
    user: S.String,
  })),
});

export type AdminReportsResponse = S.Schema.Type<typeof AdminReportsResponseSchema>;
