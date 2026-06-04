export default function AdminQuestionsPage() {
  return (
    <div>
      <h1 style={{ fontSize: "1.5rem", fontWeight: 600, marginBottom: "1.5rem" }}>Manage Questions</h1>
      <div className="glass-card" style={{ padding: "2rem" }}>
        <p style={{ color: "var(--muted-foreground)" }}>
          Question bank management is available through the Admin Console on the Overview page.
          Create and manage questions with bilingual content from the CRUD console.
        </p>
      </div>
    </div>
  );
}
