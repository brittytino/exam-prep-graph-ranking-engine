import { Schema } from "effect";

export const SystemStatsSchema = Schema.Struct({
  totalUsers: Schema.Number,
  exams: Schema.Number,
  materials: Schema.Number,
  totalRevenuePaise: Schema.Number,
  pendingCreators: Schema.Number,
  activeSubscriptions: Schema.Number,
});

export type SystemStatsDto = Schema.Schema.Type<typeof SystemStatsSchema>;
