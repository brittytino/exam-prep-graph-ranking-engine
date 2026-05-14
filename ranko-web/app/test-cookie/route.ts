import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("rk_session")?.value;
  
  if (!token) return NextResponse.json({ error: "No rk_session cookie found" });

  try {
    const payloadBase64 = token.split('.')[1];
    if (!payloadBase64) return NextResponse.json({ error: "Invalid token format" });

    const payloadStr = Buffer.from(payloadBase64, 'base64').toString('utf-8');
    const payload = JSON.parse(payloadStr);

    return NextResponse.json({ payload });
  } catch (error: any) {
    return NextResponse.json({ error: error.message });
  }
}
