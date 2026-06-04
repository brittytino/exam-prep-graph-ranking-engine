import { v2 as cloudinary } from "cloudinary";
import { env } from "@/src/config/env";
import { Redacted } from "effect";

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: Redacted.value(env.CLOUDINARY_API_SECRET),
  secure: true
});

export function getSignedMediaUrl(publicId: string, expiresAtSeconds: number, watermarkText?: string) {
  const options: any = {
    sign_url: true,
    secure: true,
    type: "authenticated",
    version: 1,
    expires_at: expiresAtSeconds
  };

  if (watermarkText) {
    options.transformation = [
      {
        overlay: {
          font_family: "Arial",
          font_size: 14,
          font_weight: "bold",
          text: `Licensed to ${watermarkText}`
        },
        color: "rgba(150, 150, 150, 0.4)",
        gravity: "south_east",
        x: 20,
        y: 20
      }
    ];
  }

  return cloudinary.url(publicId, options);
}

export { cloudinary };
