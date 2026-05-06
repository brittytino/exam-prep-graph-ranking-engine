import { ReactNode } from "react";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";

async function checkIsAdmin(): Promise<boolean> {
  return true; // DEV MODE MOCK - always allow while backend is offline
}

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const isAdmin = await checkIsAdmin();

  if (!isAdmin) {
    redirect("/login?error=access_denied");
  }

  return (
    <div className="min-h-screen">
      {children}
    </div>
  );
}
