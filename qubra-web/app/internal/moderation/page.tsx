export default function AdminModerationPage() {
  return (
    <div>
      <h1 style={{ fontSize: "1.5rem", fontWeight: 600, marginBottom: "1.5rem" }}>Content Moderation</h1>
      <div className="glass-card" style={{ padding: "2rem" }}>
        <p style={{ color: "var(--muted-foreground)" }}>
          Review and moderate creator submissions through the Admin Console on the Overview page.
          Approve or reject pending content submissions.
        </p>
      </div>
    </div>
  );
}
