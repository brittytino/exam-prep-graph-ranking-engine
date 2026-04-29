import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { createExam } from "@/src/modules/admin/service";
import { listExams } from "@/src/modules/academic/service";
import { ok, fail } from "@/src/common/http";
import { z } from "zod";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request, ["admin"]);
    const exams = await listExams();
    return ok(exams);
  } catch (error) {
    if (error.message === "Unauthorized") return fail("Unauthorized", 401);
    if (error.message === "Forbidden") return fail("Forbidden", 403);
    console.error("List Exams Error:", error);
    return fail("Failed to fetch exams", 500);
  }
}

const createSchema = z.object({
  code: z.string().min(2).max(20),
  nameTa: z.string().min(1),
  nameEn: z.string().min(1),
  sortOrder: z.number().int().default(0),
});

export async function POST(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const body = await request.json();
    const { code, nameTa, nameEn, sortOrder } = createSchema.parse(body);

    const exam = await createExam({ code, nameTa, nameEn, sortOrder });
    return ok(exam);
  } catch (error) {
    if (error instanceof z.ZodError) return fail("Validation error", 400, error.errors);
    if (error.message === "Unauthorized") return fail("Unauthorized", 401);
    if (error.message === "Forbidden") return fail("Forbidden", 403);
    console.error("Create Exam Error:", error);
    return fail("Failed to create exam", 500);
  }
}
