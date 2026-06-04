import { NextRequest } from "next/server";
import { AuthController } from "@/src/modules/auth/authController";
import { handleError } from "@/src/common/http";

export async function POST(request: NextRequest) {
  try {
    return await AuthController.verify2fa(request);
  } catch (error) {
    return handleError(error, "Failed to verify 2FA");
  }
}
