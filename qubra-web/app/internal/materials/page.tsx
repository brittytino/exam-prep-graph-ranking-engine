export default function AdminMaterialsPage() {
  return (
    <div>
      <h1 style={{ fontSize: "1.5rem", fontWeight: 600, marginBottom: "1.5rem" }}>Manage Materials</h1>
      <div className="glass-card" style={{ padding: "2rem" }}>
        <p style={{ color: "var(--muted-foreground)" }}>
          Material management is available through the Admin Console on the Overview page.
          Upload, categorize, and manage study materials from the CRUD console.
        </p>
      </div>
    </div>
  );
}
