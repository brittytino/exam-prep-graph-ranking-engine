import Link from "next/link";

const pillars = [
  {
    title: "Structured Learning",
    description:
      "Every note, PDF, and PYQ is anchored to exam > subject > topic, keeping the full syllabus navigable and extensible."
  },
  {
    title: "High-Integrity Testing",
    description:
      "Dynamic test generation, strict timing, server-side evaluation, negative marking, percentile, and live leaderboard support."
  },
  {
    title: "Controlled Creator Economy",
    description:
      "Verified creator uploads, moderation workflow, compliant monetization split, and trackable withdrawal lifecycle."
  },
  {
    title: "Daily 10-15 Minute Loop",
    description:
      "Deterministic daily five-question mini test, one high-value concept, and streak tracking from weakest topics."
  }
];

export default function PublicPage() {
  return (
    <div className="page-wrap">
      <section className="hero">
        <span className="chip">Tamil Nadu Focused</span>
        <h1>Ranko</h1>
        <p>
          ranko.app is a data-driven exam platform for TNPSC, TNUSRB, TET, TRB, and beyond. Every product
          behavior is controlled by normalized academic data so admins can expand exams and content without
          redeploying code.
        </p>
      </section>

      <section className="grid">
        {pillars.map((pillar) => (
          <article className="card" key={pillar.title}>
            <h3>{pillar.title}</h3>
            <p>{pillar.description}</p>
          </article>
        ))}
      </section>

      <section className="grid" style={{ marginTop: 16 }}>
        <article className="card">
          <h3>Admin Control Center</h3>
          <p>Manage exams, subjects, topics, materials, questions, pricing, and creator moderation from one panel.</p>
          <p style={{ marginTop: 14 }}>
            <Link className="btn" href="/admin">
              Open Admin Panel
            </Link>
          </p>
        </article>
      </section>
    </div>
  );
}
