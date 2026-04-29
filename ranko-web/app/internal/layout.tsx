import { ReactNode } from "react";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createClient } from "../../lib/supabase/server";

async function checkIsAdmin(): Promise<boolean> {
  try {
    // 1. Check Supabase session exists
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    // 2. Check role from profiles table via Supabase (service role bypasses RLS)
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    return profile?.role === "admin";
  } catch {
    return false;
  }
}

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const isAdmin = await checkIsAdmin();

  if (!isAdmin) {
    redirect("/login?error=access_denied");
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg-secondary)" }}>
      {/* Admin Sidebar */}
      <aside style={{
        width: "260px",
        background: "var(--bg-tertiary)",
        borderRight: "1px solid var(--border-subtle)",
        padding: "24px",
        display: "flex",
        flexDirection: "column",
        gap: "32px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{
            width: "32px", height: "32px", borderRadius: "8px",
            background: "linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "white", fontWeight: "bold",
          }}>R</div>
          <span style={{ fontSize: "1.1rem", fontWeight: 600 }}>Ranko Admin</span>
        </div>

        <nav style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          {[
            { label: "Overview", icon: "📊" },
            { label: "Exams", icon: "📋" },
            { label: "Materials", icon: "📚" },
            { label: "Questions", icon: "❓" },
            { label: "Users", icon: "👥" },
            { label: "Moderation", icon: "🔍" },
            { label: "Earnings", icon: "💰" },
          ].map(({ label, icon }, idx) => (
            <a key={label} href="#" style={{
              padding: "10px 14px", borderRadius: "8px",
              background: idx === 0 ? "rgba(59,130,246,0.1)" : "transparent",
              color: idx === 0 ? "var(--accent-primary)" : "var(--text-secondary)",
              fontWeight: 500, fontSize: "0.95rem",
              display: "flex", alignItems: "center", gap: "10px",
              transition: "background 0.15s", textDecoration: "none",
            }}>
              <span style={{ fontSize: "1rem" }}>{icon}</span>
              {label}
            </a>
          ))}
        </nav>

        {/* Logout */}
        <form action="/api/auth/logout" method="POST" style={{ marginTop: "auto" }}>
          <button style={{
            width: "100%", padding: "10px 14px", background: "transparent",
            border: "1px solid var(--border-subtle)", borderRadius: "8px",
            color: "var(--text-secondary)", cursor: "pointer", fontSize: "0.9rem",
            fontWeight: 500,
          }}>
            Sign out
          </button>
        </form>
      </aside>

      <main style={{ flex: 1, padding: "40px", overflowY: "auto" }}>
        {children}
      </main>
    </div>
  );
}
