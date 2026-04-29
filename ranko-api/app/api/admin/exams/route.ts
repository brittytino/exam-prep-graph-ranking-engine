import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSession } from "@/src/common/auth";
import { fail, ok } from "@/src/common/http";
import { createExam, listAcademicGraph } from "@/src/modules/academic/service";

const schema = z.object({
  code: z.string().min(2).max(30),
  nameTa: z.string().min(2),
  nameEn: z.string().min(2),
  sortOrder: z.number().int().optional()
});

export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    return ok(await listAcademicGraph());
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Unauthorized", 403);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const body = schema.parse(await request.json());
    const exam = await createExam(body);
    return ok(exam, 201);
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Unable to create exam", 400);
  }
}
