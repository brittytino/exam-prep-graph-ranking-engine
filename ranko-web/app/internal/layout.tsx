import { ReactNode } from "react";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";


type SessionPayload = {
  sub: string;
  email: string;
  role: string;
};

async function getAdminSession(): Promise<SessionPayload | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("rk_session")?.value;
    if (!token) return null;

    const payloadBase64 = token.split('.')[1];
    if (!payloadBase64) return null;

    const payloadStr = Buffer.from(payloadBase64, 'base64').toString('utf-8');
    const payload = JSON.parse(payloadStr) as SessionPayload;
    
    console.log("INTERNAL LAYOUT PARSED PAYLOAD:", payload);

    if (payload.role !== "admin") {
      console.log("INTERNAL LAYOUT REJECTING: Role is not admin");
      return null;
    }
    
    console.log("INTERNAL LAYOUT ACCEPTING ADMIN");
    return payload;
  } catch (error) {
    console.error("INTERNAL LAYOUT ERROR:", error);
    return null;
  }
}

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getAdminSession();

  if (!session) {
    redirect("/login?error=access_denied");
  }

  return (
    <div className="min-h-screen">
      {children}
    </div>
  );
}
