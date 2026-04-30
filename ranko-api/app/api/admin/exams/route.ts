import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { createExam } from "@/src/modules/admin/service";
import { listExams } from "@/src/modules/academic/service";
import { fail, handleError, ok } from "@/src/common/http";import { z } from "zod";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request, ["admin"]);
    const exams = await listExams();
    return ok(exams);
  } catch (error) {
    return handleError(error, "Unauthorized");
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
    return handleError(error, "Validation error");
  }
}
