import { v2 as cloudinary } from "cloudinary";
import { validateViewerSession } from "./protectedContentService.server";
import { ContentChunkError } from "./protectedContentErrors";

/**
 * Server-side PDF page streaming proxy.
 * 
 * SECURITY: Raw Cloudinary URLs NEVER leave the server.
 * We fetch the content here and forward it as a raw stream to the client.
 * The client only receives bytes — never the source URL.
 */
export async function streamProtectedChunk(params: {
  sessionToken: string;
  page: number;
}): Promise<{ body: ReadableStream; contentType: string; contentLength?: number }> {
  // 1. Validate the viewer session
  const session = await validateViewerSession(params.sessionToken);

  // 2. Get the material's Cloudinary public ID
  const prisma = (await import("@/src/common/prisma")).default;
  const material = await prisma.material.findUnique({
    where: { id: session.materialId },
    select: { cloudinaryPublicId: true, totalPages: true },
  });

  if (!material) {
    throw new ContentChunkError({ message: "Material not found." });
  }

  if (params.page > (material.totalPages ?? 9999)) {
    throw new ContentChunkError({ message: "Page out of range." });
  }

  // 3. Build the signed Cloudinary URL server-side (never sent to client)
  const expiresAt = Math.floor(Date.now() / 1000) + 300; // 5-min signed URL (very short)
  
  const signedUrl = cloudinary.url(material.cloudinaryPublicId, {
    sign_url: true,
    secure: true,
    type: "authenticated",
    expires_at: expiresAt,
    // For paginated PDFs, use page-based transformation
    transformation: [
      { page: params.page, flags: "attachment:false" },
    ],
  });

  // 4. Fetch the content from Cloudinary server-side
  const response = await fetch(signedUrl, {
    headers: {
      "Accept": "application/pdf, image/png, image/*",
    },
  });

  if (!response.ok) {
    throw new ContentChunkError({
      message: "Failed to fetch content chunk.",
      details: { status: response.status, signedUrl: "[REDACTED]" },
    });
  }

  // 5. Track pages viewed (non-blocking)
  prisma.viewerSession.updateMany({
    where: { sessionToken: params.sessionToken },
    data: { pagesViewed: { increment: 1 }, lastHeartbeatAt: new Date() },
  }).catch(() => { /* non-critical */ });

  // 6. Return body stream (raw bytes — source URL never exposed)
  return {
    body: response.body as ReadableStream,
    contentType: response.headers.get("content-type") ?? "application/octet-stream",
    ...(response.headers.get("content-length") != null
      ? { contentLength: parseInt(response.headers.get("content-length")!, 10) }
      : {}),
  };
}
