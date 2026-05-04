import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero Section */}
      <section style={{ paddingTop: "128px", paddingBottom: "80px", overflow: "hidden" }}>
        <div className="container relative" style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 1.5rem" }}>
          <div style={{ maxWidth: "3xl" }}>
            <div className="animate-fade-in" style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "4px 12px", borderRadius: "999px", background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.2)", color: "var(--primary)", fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "24px" }}>
              <span style={{ position: "relative", display: "flex", height: "8px", width: "8px" }}>
                <span style={{ position: "absolute", display: "inline-flex", height: "100%", width: "100%", borderRadius: "999px", background: "var(--primary)", opacity: 0.75, animation: "ping 1s cubic-bezier(0, 0, 0.2, 1) infinite" }}></span>
                <span style={{ position: "relative", display: "inline-flex", borderRadius: "999px", height: "8px", width: "8px", background: "var(--primary)" }}></span>
              </span>
              Tamil Nadu's #1 Preparation Tool
            </div>
            <h1 style={{ fontSize: "clamp(2.5rem, 5vw, 4.5rem)", fontWeight: 800, lineHeight: 1.1, marginBottom: "24px" }}>
              வெற்றிக்கான <span className="gradient-text">அதிவேக வழி</span>
            </h1>
            <p style={{ fontSize: "clamp(1rem, 2vw, 1.25rem)", color: "var(--muted-foreground)", maxWidth: "640px", lineHeight: 1.7, marginBottom: "32px" }}>
              TNPSC, TNUSRB, TET போன்ற தமிழ்நாடு அரசு தேர்வுகளில் வெற்றிபெற வடிவமைக்கப்பட்ட அதிநவீன தளம். தினமும் 10 நிமிடங்கள், உங்கள் கனவு வேலை உங்கள் கையில்.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", paddingTop: "16px" }}>
              <Link href="/login" className="button-primary" style={{ fontSize: "1.125rem", padding: "16px 32px" }}>இலவசமாகத் தொடங்குங்கள்</Link>
              <button style={{ padding: "16px 32px", borderRadius: "12px", border: "1px solid var(--border)", background: "transparent", color: "var(--foreground)", fontWeight: 600, cursor: "pointer" }}>ஆப் தரவிறக்கம்</button>
            </div>
          </div>

          {/* Stats Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", marginTop: "80px" }}>
            {[
              { label: 'மாணவர்கள்', value: '50,000+' },
              { label: 'வினாக்கள்', value: '25,000+' },
              { label: 'மாதிரித் தேர்வுகள்', value: '500+' },
              { label: 'வெற்றி விகிதம்', value: '92%' },
            ].map((stat, i) => (
              <div key={i} className="glass-card animate-fade-in" style={{ padding: "24px", textAlign: "center", animationDelay: `${i * 0.1}s` }}>
                <div className="gradient-text" style={{ fontSize: "1.5rem", fontWeight: 700 }}>{stat.value}</div>
                <div style={{ fontSize: "0.875rem", color: "var(--muted-foreground)", marginTop: "4px" }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Ambient background blur */}
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: "600px", height: "600px", background: "rgba(59,130,246,0.2)", borderRadius: "999px", filter: "blur(120px)", zIndex: -1, opacity: 0.3 }}></div>
      </section>

      <Footer />
    </div>
  );
}
