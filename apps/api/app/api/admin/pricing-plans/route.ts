import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession } from "@/src/common/auth";
import { fail, ok } from "@/src/common/http";
import { createPricingPlan, listPricingPlans } from "@/src/modules/academic/service";

const schema = z.object({
  examId: z.string().uuid().optional(),
  code: z.string().min(2).max(60),
  titleTa: z.string().min(2),
  titleEn: z.string().min(2),
  amountPaise: z.number().int().positive(),
  durationDays: z.number().int().positive(),
  isActive: z.boolean().optional()
});

export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    return ok(await listPricingPlans());
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Unable to fetch pricing plans", 403);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const body = schema.parse(await request.json());
    return ok(await createPricingPlan(body), 201);
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Unable to create pricing plan", 400);
  }
}
