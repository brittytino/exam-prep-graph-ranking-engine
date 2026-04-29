import { ReactNode } from "react";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
async function checkIsAdmin(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("ranko_session")?.value;
    if (!token) return false;

    const apiUrl = process.env.INTERNAL_API_URL || 'http://localhost:3001';
    const res = await fetch(`${apiUrl}/api/auth/me`, {
      headers: {
        Cookie: `ranko_session=${token}`,
      },
      cache: 'no-store',
    });

    if (!res.ok) return false;
    
    const data = await res.json();
    return data.profile?.role === "admin";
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
            { label: "Overview", icon: "📊", href: "/internal" },
            { label: "Exams", icon: "📋", href: "/internal/exams" },
            { label: "Materials", icon: "📚", href: "/internal/materials" },
            { label: "Questions", icon: "❓", href: "/internal/questions" },
            { label: "Users", icon: "👥", href: "/internal/users" },
            { label: "Moderation", icon: "🔍", href: "/internal/moderation" },
            { label: "Earnings", icon: "💰", href: "/internal/earnings" },
          ].map(({ label, icon, href }) => (
            <a key={label} href={href} style={{
              padding: "10px 14px", borderRadius: "8px",
              background: "transparent",
              color: "var(--muted-foreground)",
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
