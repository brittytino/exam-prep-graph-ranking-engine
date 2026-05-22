import { z } from "zod";
import { fetchApi } from "./client";
import {
  Step1Schema,
  Step2Schema,
  Step3Schema,
  Step4Schema,
  OnboardingProgressResponseSchema,
} from "../schemas/onboarding";

export const onboardingApi = {
  getProgress: async () => {
    return fetchApi("/api/onboarding/progress", OnboardingProgressResponseSchema, {
      method: "GET",
    });
  },

  saveStep1: async (data: z.infer<typeof Step1Schema>) => {
    return fetchApi("/api/onboarding/step/1", z.object({ success: z.boolean() }), {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  saveStep2: async (data: z.infer<typeof Step2Schema>) => {
    return fetchApi("/api/onboarding/step/2", z.object({ success: z.boolean() }), {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  saveStep3: async (data: z.infer<typeof Step3Schema>) => {
    return fetchApi("/api/onboarding/step/3", z.object({ success: z.boolean() }), {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  saveStep4: async (data: z.infer<typeof Step4Schema>) => {
    return fetchApi("/api/onboarding/step/4", z.object({ success: z.boolean() }), {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  complete: async () => {
    return fetchApi("/api/onboarding/complete", z.object({ success: z.boolean() }), {
      method: "POST",
    });
  },
};
