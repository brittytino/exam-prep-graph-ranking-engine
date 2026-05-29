import { NextRequest, NextResponse } from "next/server";
import { cloudinary } from "@/src/common/cloudinary";
import { Readable } from "stream";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ message: "No file provided" }, { status: 400 });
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
