import { v2 as cloudinary } from "cloudinary";
import { env } from "@/src/config/env";

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
  secure: true
});

export function getSignedMediaUrl(publicId: string, expiresAtSeconds: number) {
  return cloudinary.url(publicId, {
    sign_url: true,
    secure: true,
    type: "authenticated",
    version: 1,
    expires_at: expiresAtSeconds
  });
}

export { cloudinary };
