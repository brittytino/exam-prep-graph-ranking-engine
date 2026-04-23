import { AdminConsole } from "@/components/AdminConsole";

export default function AdminPage() {
  return (
    <div className="admin-layout">
      <div className="admin-header">
        <div>
          <span className="chip">Admin Panel</span>
          <h1 style={{ margin: "8px 0 0" }}>Ranko Control Center</h1>
          <p className="muted" style={{ margin: "6px 0 0" }}>
            Fully data-driven onboarding for exams, syllabus graph, tests, pricing, and creator economy.
          </p>
        </div>
      </div>
      <AdminConsole />
    </div>
  );
}
