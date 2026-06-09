import { Effect } from "effect";
import { Schema as S } from "effect";
import { request } from "../../lib/effect/ApiClient";
import {
  Step1Schema,
  Step2Schema,
  Step3Schema,
  Step4Schema,
  OnboardingProgressResponseSchema,
  SuccessResponseSchema,
} from "./onboardingSchema";

export const onboardingService = {
  getProgress: () => {
    return request(
      "/api/onboarding/progress",
      OnboardingProgressResponseSchema,
      { method: "GET" }
    );
  },

  saveStep1: (data: S.Schema.Type<typeof Step1Schema>) => {
    return request(
      "/api/onboarding/step/1",
      SuccessResponseSchema,
      { method: "POST", body: JSON.stringify(data) }
    );
  },

  saveStep2: (data: S.Schema.Type<typeof Step2Schema>) => {
    return request(
      "/api/onboarding/step/2",
      SuccessResponseSchema,
      { method: "POST", body: JSON.stringify(data) }
    );
  },

  saveStep3: (data: S.Schema.Type<typeof Step3Schema>) => {
    return request(
      "/api/onboarding/step/3",
      SuccessResponseSchema,
      { method: "POST", body: JSON.stringify(data) }
    );
  },

  saveStep4: (data: S.Schema.Type<typeof Step4Schema>) => {
    return request(
      "/api/onboarding/step/4",
      SuccessResponseSchema,
      { method: "POST", body: JSON.stringify(data) }
    );
  },

  complete: () => {
    return request(
      "/api/onboarding/complete",
      SuccessResponseSchema,
      { method: "POST" }
    );
  },
};
