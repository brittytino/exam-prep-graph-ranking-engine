import { NextRequest } from "next/server";
import { AcademicController } from "@/src/modules/academic/academicController";

export async function GET(_request: NextRequest) {
  return AcademicController.listExams();
}
