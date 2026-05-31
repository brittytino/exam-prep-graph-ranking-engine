import { NextRequest, NextResponse } from "next/server";
import { cloudinary } from "@/src/common/cloudinary";
import { Readable } from "stream";
import { requireSession } from "@/src/common/auth";

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ message: "No file provided" }, { status: 400 });
    }

    const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ message: "File too large. Max size is 5MB." }, { status: 400 });
    }

    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedMimeTypes.includes(file.type)) {
      return NextResponse.json({ message: "Invalid file type. Only JPEG, PNG and WEBP are allowed." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    return new Promise<NextResponse>((resolve) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "profile_pictures",
        },
        (error, result) => {
          if (error || !result) {
            console.error("[CLOUDINARY UPLOAD ERROR]", error);
            resolve(NextResponse.json({ message: "Failed to upload image to Cloudinary" }, { status: 500 }));
            return;
          }
          resolve(NextResponse.json({ url: result.secure_url }));
        }
      );

      const readableStream = new Readable();
      readableStream.push(buffer);
      readableStream.push(null);
      readableStream.pipe(uploadStream);
    });
  } catch (error) {
    console.error("[UPLOAD API ERROR]", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
