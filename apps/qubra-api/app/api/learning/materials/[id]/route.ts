import { NextRequest } from "next/server";
import { MaterialsController } from "@/src/modules/materials/materialsController";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
  return MaterialsController.getMaterialById(params.id);
}
