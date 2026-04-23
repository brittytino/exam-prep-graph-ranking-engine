import Link from "next/link";
import { Navbar } from "../../components/Navbar";
import { Footer } from "../../components/Footer";

const features = [
  {
    title: "Structured Learning Path",
    description: "Every PYQ, note, and concept card is mapped to exam → subject → topic, ensuring you never miss a syllabus node.",
    icon: "📚",
  },
  {
    title: "High-Integrity Testing",
    description: "Dynamic mock tests with server-side evaluation, negative marking, percentile ranking, and live leaderboards.",
    icon: "⏱️",
  },
  {
    title: "Daily 10-Minute Habit Loop",
    description: "Five questions every day, one high-value concept, and a streak counter — all driven by your weakest topics.",
    icon: "🔥",
  },
  {
    title: "Tamil-First Experience",
    description: "All content, questions, and explanations available in Tamil with English fallback. Built for Tamil Nadu aspirants.",
    icon: "🇮🇳",
  },
];

const exams = [
  { name: "TNPSC Group 1 / 2 / 4", tag: "Most Popular" },
  { name: "TNUSRB SI & Constable", tag: null },
  { name: "TN TRB (Teachers)", tag: null },
  { name: "TNEB (Electricity Board)", tag: null },
  { name: "TNPCB", tag: null },
  { name: "TNFUSRC (Forest)", tag: null },
  { name: "State Transport Corporation", tag: null },
  { name: "Banking & RRB", tag: "Coming Soon" },
];

const plans = [
  {
    name: "Free",
    price: "₹0",
    period: "forever",
    features: [
      "Daily 5-question mini test",
      "3 free study materials / month",
      "Basic analytics",
      "Streak tracking",
    ],
    cta: "Get Started Free",
    href: "/login",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "₹149",
    period: "/ month",
    features: [
      "Unlimited mock tests",
      "Full material library",
      "Advanced analytics & weak area AI",
      "Offline access",
      "Priority support",
    ],
    cta: "Start Pro",
    href: "/login?plan=pro",
    highlighted: true,
  },
];

export default function PublicPage() {
  return (
    <>
      <Navbar />
      <main style={{ paddingTop: "120px", paddingBottom: "80px" }}>
        {/* ── HERO ──────────────────────────────────── */}
        <section className="container">
          <div
            className="glass-panel"
            style={{
              padding: "80px 40px",
              textAlign: "center",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              background:
                "linear-gradient(180deg, rgba(28,28,33,0.4) 0%, rgba(19,19,22,0.8) 100%)",
            }}
          >
            <div
              style={{
                background: "rgba(59,130,246,0.1)",
                border: "1px solid rgba(59,130,246,0.2)",
                color: "var(--accent-primary)",
                padding: "6px 16px",
                borderRadius: "999px",
                fontSize: "0.85rem",
                fontWeight: 600,
                marginBottom: "24px",
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                boxShadow: "0 0 12px rgba(59,130,246,0.2)",
              }}
            >
              ✨ Tamil Nadu&apos;s Premier Exam Ecosystem
            </div>

            <h1 style={{ maxWidth: "800px", marginBottom: "24px" }}>
              Master your competitive exams with{" "}
              <span className="text-gradient-primary">precision</span>.
            </h1>

            <p
              style={{
                maxWidth: "600px",
                fontSize: "1.15rem",
                color: "var(--text-secondary)",
                marginBottom: "40px",
                lineHeight: 1.7,
              }}
            >
              Ranko is a data-driven platform for TNPSC, TNUSRB, and TRB. Stop
              guessing what to study — our system builds your daily habit loops
              based on your actual weak spots.
            </p>

            <div
              style={{
                display: "flex",
                gap: "16px",
                flexWrap: "wrap",
                justifyContent: "center",
              }}
            >
              <Link
                href="/login"
                className="btn btn-primary"
                style={{ padding: "16px 32px", fontSize: "1.1rem" }}
              >
                Start Learning Free
              </Link>
              <Link
                href="#features"
                className="btn btn-secondary"
                style={{ padding: "16px 32px", fontSize: "1.1rem" }}
              >
                See How It Works
              </Link>
            </div>
          </div>
        </section>

        {/* ── FEATURES ──────────────────────────────── */}
        <section
          id="features"
          className="container"
          style={{ marginTop: "120px" }}
        >
          <div style={{ textAlign: "center", marginBottom: "64px" }}>
            <h2 style={{ marginBottom: "16px" }}>
              Built for{" "}
              <span className="text-gradient">Real Results</span>
            </h2>
            <p
              style={{
                color: "var(--text-secondary)",
                maxWidth: "500px",
                margin: "0 auto",
              }}
            >
              Everything you need to clear the exam — structured PYQs, live
              mock tests, and a smart habit engine.
            </p>
          </div>

          <div className="grid-cols-2">
            {features.map((f) => (
              <article
                key={f.title}
                className="card"
                style={{ display: "flex", flexDirection: "column", gap: "16px" }}
              >
                <div
                  style={{
                    width: "52px",
                    height: "52px",
                    borderRadius: "14px",
                    background: "var(--bg-tertiary)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "26px",
                    border: "1px solid var(--border-subtle)",
                    flexShrink: 0,
                  }}
                >
                  {f.icon}
                </div>
                <div>
                  <h3
                    style={{ fontSize: "1.2rem", marginBottom: "8px" }}
                  >
                    {f.title}
                  </h3>
                  <p
                    style={{
                      color: "var(--text-secondary)",
                      lineHeight: 1.6,
                    }}
                  >
                    {f.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ── EXAMS ─────────────────────────────────── */}
        <section
          id="exams"
          className="container"
          style={{ marginTop: "120px" }}
        >
          <div style={{ textAlign: "center", marginBottom: "56px" }}>
            <h2 style={{ marginBottom: "16px" }}>
              Exam{" "}
              <span className="text-gradient">Coverage</span>
            </h2>
            <p
              style={{
                color: "var(--text-secondary)",
                maxWidth: "480px",
                margin: "0 auto",
              }}
            >
              Ranko covers all major Tamil Nadu competitive exams with
              syllabus-mapped content.
            </p>
          </div>

          <div className="grid-cols-4">
            {exams.map((exam) => (
              <div
                key={exam.name}
                className="card"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "8px",
                }}
              >
                <span style={{ fontWeight: 500, fontSize: "0.95rem" }}>
                  {exam.name}
                </span>
                {exam.tag && (
                  <span
                    style={{
                      fontSize: "0.72rem",
                      fontWeight: 600,
                      padding: "3px 8px",
                      borderRadius: "999px",
                      background:
                        exam.tag === "Coming Soon"
                          ? "rgba(245,158,11,0.1)"
                          : "rgba(59,130,246,0.1)",
                      color:
                        exam.tag === "Coming Soon"
                          ? "var(--semantic-warning)"
                          : "var(--accent-primary)",
                      border: `1px solid ${
                        exam.tag === "Coming Soon"
                          ? "rgba(245,158,11,0.2)"
                          : "rgba(59,130,246,0.2)"
                      }`,
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    {exam.tag}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* ── PRICING ───────────────────────────────── */}
        <section
          id="pricing"
          className="container"
          style={{ marginTop: "120px" }}
        >
          <div style={{ textAlign: "center", marginBottom: "56px" }}>
            <h2 style={{ marginBottom: "16px" }}>
              Simple,{" "}
              <span className="text-gradient">Affordable</span> Pricing
            </h2>
            <p
              style={{
                color: "var(--text-secondary)",
                maxWidth: "480px",
                margin: "0 auto",
              }}
            >
              Designed for Tamil Nadu aspirants and teachers. No hidden fees.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "24px",
              maxWidth: "720px",
              margin: "0 auto",
            }}
          >
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={plan.highlighted ? "glass-panel" : "card"}
                style={{
                  padding: "36px",
                  position: "relative",
                  ...(plan.highlighted
                    ? {
                        borderColor: "rgba(59,130,246,0.4)",
                        background:
                          "linear-gradient(160deg, rgba(59,130,246,0.08) 0%, rgba(139,92,246,0.06) 100%)",
                      }
                    : {}),
                }}
              >
                {plan.highlighted && (
                  <div
                    style={{
                      position: "absolute",
                      top: "-12px",
                      left: "50%",
                      transform: "translateX(-50%)",
                      background:
                        "linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))",
                      color: "white",
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      padding: "4px 14px",
                      borderRadius: "999px",
                    }}
                  >
                    Most Popular
                  </div>
                )}
                <h3 style={{ fontSize: "1.25rem", marginBottom: "8px" }}>
                  {plan.name}
                </h3>
                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    gap: "4px",
                    marginBottom: "24px",
                  }}
                >
                  <span
                    style={{ fontSize: "2.5rem", fontWeight: 800 }}
                  >
                    {plan.price}
                  </span>
                  <span style={{ color: "var(--text-secondary)" }}>
                    {plan.period}
                  </span>
                </div>
                <ul
                  style={{
                    listStyle: "none",
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                    marginBottom: "28px",
                  }}
                >
                  {plan.features.map((feat) => (
                    <li
                      key={feat}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        color: "var(--text-secondary)",
                        fontSize: "0.95rem",
                      }}
                    >
                      <span style={{ color: "var(--semantic-success)", fontWeight: 700 }}>
                        ✓
                      </span>
                      {feat}
                    </li>
                  ))}
                </ul>
                <Link
                  href={plan.href}
                  className={`btn ${plan.highlighted ? "btn-primary" : "btn-secondary"}`}
                  style={{ width: "100%", padding: "14px" }}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
