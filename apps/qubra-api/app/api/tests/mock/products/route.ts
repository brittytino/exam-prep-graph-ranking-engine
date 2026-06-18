import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { getMockTestProducts } from "@/src/modules/tests/mock.service";
import { handleError, ok } from "@/src/common/http";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const products = await getMockTestProducts(session.sub);
    return ok({ products });
  } catch (error) {
    return handleError(error, "Failed to fetch mock test products");
  }
}
