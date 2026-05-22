import { NextRequest } from "next/server";
import { MaterialsController } from "@/src/modules/materials/materialsController";

export async function GET(request: NextRequest) {
  return MaterialsController.listMaterials(request);
}
