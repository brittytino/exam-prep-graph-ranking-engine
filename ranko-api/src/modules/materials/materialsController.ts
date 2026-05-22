import { Effect, Layer, ManagedRuntime } from "effect";
import { Schema } from "@effect/schema";
import { NextRequest } from "next/server";
import { DatabaseLive } from "@/src/common/prisma.server";
import { ok, fail } from "@/src/common/http";
import * as MaterialsService from "./materialsService.server";
import { ListMaterialsQuerySchema } from "./materialsSchema";

const MaterialsRuntime = ManagedRuntime.make(DatabaseLive);

export class MaterialsController {
  /**
   * GET /api/learning/materials?examId=...&topicId=...&kind=pdf&page=1&limit=20
   */
  static async listMaterials(request: NextRequest) {
    const { searchParams } = request.nextUrl;

    const rawQuery: Record<string, unknown> = {};
    const examIdVal = searchParams.get("examId");
    const topicIdVal = searchParams.get("topicId");
    const kindVal = searchParams.get("kind");
    const pageVal = searchParams.get("page");
    const limitVal = searchParams.get("limit");
    if (examIdVal !== null) rawQuery["examId"] = examIdVal;
    if (topicIdVal !== null) rawQuery["topicId"] = topicIdVal;
    if (kindVal !== null) rawQuery["kind"] = kindVal;
    if (pageVal !== null) rawQuery["page"] = Number(pageVal);
    if (limitVal !== null) rawQuery["limit"] = Number(limitVal);

    const decodeResult = Schema.decodeUnknownEither(ListMaterialsQuerySchema)(rawQuery);
    if (decodeResult._tag === "Left") {
      return fail("Invalid query parameters", 400, "VALIDATION_ERROR", decodeResult.left.message);
    }

    const program = MaterialsService.listMaterialsEffect(decodeResult.right).pipe(
      Effect.map((data) => ok(data)),
      Effect.catchAll((e) =>
        Effect.succeed(fail("Failed to list materials", 500, "INTERNAL_ERROR", e))
      )
    );

    return MaterialsRuntime.runPromise(program);
  }

  /**
   * GET /api/learning/materials/:id
   */
  static async getMaterialById(materialId: string) {
    const program = MaterialsService.getMaterialByIdEffect(materialId).pipe(
      Effect.map((material) => ok({ material })),
      Effect.catchAll((e) => {
        switch (e._tag) {
          case "MaterialNotFoundError":
            return Effect.succeed(fail(e.message, 404, "NOT_FOUND"));
          case "DatabaseError":
            return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", e.details));
          default:
            return Effect.succeed(fail("Internal error", 500, "INTERNAL_ERROR"));
        }
      })
    );

    return MaterialsRuntime.runPromise(program);
  }

  /**
   * GET /api/learning/materials/:id/signed-url
   */
  static async getSignedUrl(userId: string, materialId: string) {
    const program = MaterialsService.generateSignedUrlEffect(userId, materialId).pipe(
      Effect.map((data) => ok(data)),
      Effect.catchAll((e) => {
        switch (e._tag) {
          case "MaterialNotFoundError":
            return Effect.succeed(fail(e.message, 404, "NOT_FOUND"));
          case "MaterialAccessDeniedError":
            return Effect.succeed(fail(e.message, 403, "FORBIDDEN"));
          case "MaterialSignedUrlError":
            return Effect.succeed(fail(e.message, 500, "INTERNAL_ERROR", e.details));
          case "DatabaseError":
            return Effect.succeed(fail("Database error", 500, "INTERNAL_ERROR", e.details));
          default:
            return Effect.succeed(fail("Internal error", 500, "INTERNAL_ERROR"));
        }
      })
    );

    return MaterialsRuntime.runPromise(program);
  }
}
