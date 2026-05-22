import { Effect } from "effect";
import { getSignedMediaUrl } from "@/src/common/cloudinary";
import { Database } from "@/src/common/prisma.server";
import { DatabaseError } from "@/src/common/errors";
import { MaterialNotFoundError, MaterialAccessDeniedError, MaterialSignedUrlError } from "./materialsErrors";
import * as Repo from "./materialsRepository.server";
import { ListMaterialsQueryDto, MaterialEntityDto, SignedUrlResponseDto } from "./materialsSchema";

// ─── Service: List Materials ──────────────────────────────────────────────────
export const listMaterialsEffect = (
  query: ListMaterialsQueryDto
): Effect.Effect<{ materials: MaterialEntityDto[]; pagination: { page: number; limit: number; total: number; pages: number } }, DatabaseError, Database> =>
  Effect.gen(function* () {
    const { materials, total } = yield* Repo.listMaterials(query);

    return {
      materials,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        pages: Math.ceil(total / query.limit),
      },
    };
  });

// ─── Service: Get Material By ID ──────────────────────────────────────────────
export const getMaterialByIdEffect = (
  materialId: string
): Effect.Effect<MaterialEntityDto, DatabaseError | MaterialNotFoundError, Database> =>
  Effect.gen(function* () {
    const material = yield* Repo.getMaterialById(materialId);

    if (!material) {
      return yield* Effect.fail(
        new MaterialNotFoundError({ message: "Material not found" })
      );
    }

    return material;
  });

// ─── Service: Generate Signed URL ─────────────────────────────────────────────
export const generateSignedUrlEffect = (
  userId: string,
  materialId: string
): Effect.Effect<SignedUrlResponseDto, DatabaseError | MaterialNotFoundError | MaterialAccessDeniedError | MaterialSignedUrlError, Database> =>
  Effect.gen(function* () {
    // 1. Fetch the material (fails if not found)
    const material = yield* getMaterialByIdEffect(materialId);

    // 2. Check access for premium content
    if (material.isPremium) {
      const hasAccess = yield* Repo.checkUserAccess(userId, materialId);
      if (!hasAccess) {
        return yield* Effect.fail(
          new MaterialAccessDeniedError({ message: "Purchase or active subscription required" })
        );
      }
    }

    // 3. Get user email for watermark
    const email = yield* Repo.getUserEmail(userId);
    const watermarkText = email ?? userId;

    // 4. Generate signed URL
    const expiresAtSeconds = Math.floor(Date.now() / 1000) + 3600;
    const signedUrl = yield* Effect.try({
      try: () => getSignedMediaUrl(material.cloudinaryPublicId, expiresAtSeconds, watermarkText),
      catch: (e) => new MaterialSignedUrlError({ message: "Failed to generate signed URL", details: e }),
    });

    // 5. Log access (non-blocking — don't fail on log failure)
    yield* Repo.logMaterialAccess(
      userId,
      materialId,
      new Date(expiresAtSeconds * 1000),
      watermarkText
    ).pipe(Effect.catchAll(() => Effect.succeed(undefined)));

    return {
      signedUrl,
      expiresAt: new Date(expiresAtSeconds * 1000).toISOString(),
    };
  });
