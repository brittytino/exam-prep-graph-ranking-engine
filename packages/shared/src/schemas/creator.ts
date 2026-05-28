import { Schema } from "@effect/schema";

export const ApplyCreatorSchema = Schema.Struct({
  bio: Schema.String.pipe(Schema.nonEmptyString()),
});

export const SubmitMaterialSchema = Schema.Struct({
  topicId: Schema.String.pipe(Schema.nonEmptyString()),
  titleTa: Schema.String.pipe(Schema.nonEmptyString()),
  titleEn: Schema.optional(Schema.String),
  kind: Schema.String.pipe(Schema.nonEmptyString()),
  cloudinaryPublicId: Schema.String.pipe(Schema.nonEmptyString()),
  languageMode: Schema.String.pipe(Schema.nonEmptyString()),
  pricePaise: Schema.optionalWith(Schema.Number.pipe(Schema.int(), Schema.greaterThanOrEqualTo(0)), { default: () => 0 }),
  isPremium: Schema.optionalWith(Schema.Boolean, { default: () => false }),
});

export type SubmitMaterialType = Schema.Schema.Type<typeof SubmitMaterialSchema>;

export const RequestWithdrawalSchema = Schema.Struct({
  amountPaise: Schema.Number.pipe(Schema.int(), Schema.greaterThanOrEqualTo(10000)),
});
