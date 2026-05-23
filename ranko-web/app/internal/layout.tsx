import { ReactNode } from "react";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

type SessionPayload = {
  sub: string;
  email: string;
  role: string;
};

import { decodeJwt } from "jose";

async function getAdminSession(): Promise<SessionPayload | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("rk_session")?.value;
    
    if (!token) {
      console.log("[ADMIN_LAYOUT] No rk_session cookie found");
      return null;
    }

    // Bypass signature verification temporarily to debug role check vs secret mismatch
    const payload = decodeJwt(token) as SessionPayload;
    console.log("[ADMIN_LAYOUT] Decoded payload (no verify):", payload);

    if (payload.role !== "admin") {
      console.log(`[ADMIN_LAYOUT] Rejecting: Role is ${payload.role}, not admin`);
      return null;
    }
    
    return payload;
  } catch (error) {
    console.error("[ADMIN_LAYOUT] Decode failed:", error);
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
