export default function AdminEarningsPage() {
  return (
    <div>
      <h1 style={{ fontSize: "1.5rem", fontWeight: 600, marginBottom: "1.5rem" }}>Creator Earnings</h1>
      <div className="glass-card" style={{ padding: "2rem" }}>
        <p style={{ color: "var(--muted-foreground)" }}>
          Monitor creator earnings, revenue splits, and payout requests through the Admin Console.
          Manage withdrawal approvals and track platform revenue.
        </p>
      </div>
    </div>
  );
}
