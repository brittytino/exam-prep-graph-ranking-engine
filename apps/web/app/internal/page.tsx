import { AdminConsole } from "@/components/AdminConsole";
import { cookies } from "next/headers";
import { fetchApi } from "../../lib/api";

export default async function InternalDashboardPage() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('session')?.value;
  
  let pData = null;

  try {
    const res = await fetchApi('/admin/overview', {
      headers: {
        'Cookie': `session=${sessionCookie}`
      }
    });

    if (res?.data) {
      pData = res.data;
    }
  } catch (err) {
    console.error("Failed to load admin overview:", err);
  }

  const activeUsers = pData?.activeUsers || "---";
  const testsTaken = pData?.testsTaken || "---";
  const reviewQueue = pData?.pendingModeration || "---";
  const revenueStr = pData?.revenueLakhs ? `₹${pData.revenueLakhs}L` : "---";

  const aiFlags = pData?.recentFlags || [];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>System Overview</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Welcome back. Here&apos;s what&apos;s happening today.</p>
        </div>
        <button className="btn btn-primary">Generate Report</button>
      </div>

      <div className="grid-cols-4" style={{ marginBottom: '32px' }}>
        <div className="card">
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '8px' }}>Active Users</div>
          <div style={{ fontSize: '2rem', fontWeight: 700 }}>{activeUsers}</div>
          <div style={{ color: 'var(--semantic-success)', fontSize: '0.85rem', marginTop: '8px' }}>+12% this week</div>
        </div>
        <div className="card">
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '8px' }}>Tests Taken</div>
          <div style={{ fontSize: '2rem', fontWeight: 700 }}>{testsTaken}</div>
          <div style={{ color: 'var(--semantic-success)', fontSize: '0.85rem', marginTop: '8px' }}>+8% this week</div>
        </div>
        <div className="card">
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '8px' }}>Pending Moderation</div>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--semantic-warning)' }}>{reviewQueue}</div>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '8px' }}>Requires manual review</div>
        </div>
        <div className="card">
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '8px' }}>Revenue (INR)</div>
          <div style={{ fontSize: '2rem', fontWeight: 700 }}>{revenueStr}</div>
          <div style={{ color: 'var(--semantic-success)', fontSize: '0.85rem', marginTop: '8px' }}>+2.4% this week</div>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Recent AI Moderation Flags</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-strong)', color: 'var(--text-secondary)' }}>
              <th style={{ padding: '12px', fontWeight: 500 }}>Content ID</th>
              <th style={{ padding: '12px', fontWeight: 500 }}>Type</th>
              <th style={{ padding: '12px', fontWeight: 500 }}>Flag Reason (OpenRouter AI)</th>
              <th style={{ padding: '12px', fontWeight: 500 }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {(aiFlags as  Array<{ id: string; type: string; reason: string }>).map((flag) => (
              <tr key={flag.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                <td style={{ padding: '12px', color: 'var(--text-secondary)' }}>{flag.id}</td>
                <td style={{ padding: '12px' }}>{flag.type}</td>
                <td style={{ padding: '12px', color: 'var(--semantic-warning)' }}>{flag.reason}</td>
                <td style={{ padding: '12px' }}>
                  <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>Review</button>
                </td>
              </tr>
            ))}
            {aiFlags.length === 0 && (
              <tr>
                <td colSpan={4} style={{ padding: '16px', color: 'var(--text-secondary)', textAlign: 'center' }}>
                  No pending AI moderation flags.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <AdminConsole />
    </div>
  );
}
