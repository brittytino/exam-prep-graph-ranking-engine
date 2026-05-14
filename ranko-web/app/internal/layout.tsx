import { ReactNode } from "react";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";


import { jwtVerify } from "jose";

type SessionPayload = {
  sub: string;
  email: string;
  role: string;
};

async function getAdminSession(): Promise<SessionPayload | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("rk_session")?.value;
    
    if (!token) {
      console.log("[ADMIN_LAYOUT] No rk_session cookie found");
      return null;
    }

    const secret = new TextEncoder().encode(process.env.JWT_SECRET || "change-me-change-me-change-me-change-me");
    const { payload } = await jwtVerify(token, secret);
    
    console.log("[ADMIN_LAYOUT] Decoded payload:", payload);

    if (payload.role !== "admin") {
      console.log(`[ADMIN_LAYOUT] Rejecting: Role is ${payload.role}, not admin`);
      return null;
    }
    
    return payload as SessionPayload;
  } catch (error) {
    console.error("[ADMIN_LAYOUT] Session verification failed:", error);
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
