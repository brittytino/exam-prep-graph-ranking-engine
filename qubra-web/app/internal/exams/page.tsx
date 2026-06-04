export default function AdminExamsPage() {
  return (
    <div>
      <h1 style={{ fontSize: "1.5rem", fontWeight: 600, marginBottom: "1.5rem" }}>Manage Exams</h1>
      <div className="glass-card" style={{ padding: "2rem" }}>
        <p style={{ color: "var(--muted-foreground)" }}>
          Exam management is available through the Admin Console on the Overview page.
          Use the CRUD console to create, update, and manage exams, subjects, and topics.
        </p>
      </div>
    </div>
  );
}
