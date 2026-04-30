import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function TermsPage() {
  return (
    <div className="min-h-screen" style={{ background: "var(--background)" }}>
      <Navbar />
      <main className="container" style={{ paddingTop: "120px", paddingBottom: "80px" }}>
        <h1 className="gradient-text" style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>Terms of Service</h1>
        <p style={{ color: "var(--muted-foreground)", marginBottom: "2rem" }}>Last updated: April 2026</p>

        <div style={{ maxWidth: "800px" }}>
          <section style={{ marginBottom: "2rem" }}>
            <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>1. Acceptance of Terms</h2>
            <p style={{ color: "var(--muted-foreground)", lineHeight: 1.8 }}>
              By accessing and using Ranko (ranko.app), you agree to be bound by these Terms of Service.
              If you do not agree, please do not use our platform.
            </p>
          </section>

          <section style={{ marginBottom: "2rem" }}>
            <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>2. User Accounts</h2>
            <p style={{ color: "var(--muted-foreground)", lineHeight: 1.8 }}>
              You are responsible for maintaining the security of your account. Ranko cannot be liable for
              unauthorized access resulting from your failure to secure your credentials.
            </p>
          </section>

          <section style={{ marginBottom: "2rem" }}>
            <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>3. Exam Integrity</h2>
            <p style={{ color: "var(--muted-foreground)", lineHeight: 1.8 }}>
              During tests, screen capture, tab switching, and app backgrounding may be monitored.
              Violations may result in test termination or account suspension. We maintain strict exam-grade integrity.
            </p>
          </section>

          <section style={{ marginBottom: "2rem" }}>
            <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>4. Content Usage</h2>
            <p style={{ color: "var(--muted-foreground)", lineHeight: 1.8 }}>
              Study materials are licensed for personal use only. Redistribution, sharing, or commercial use
              of downloaded content is prohibited and may result in legal action.
            </p>
          </section>

          <section style={{ marginBottom: "2rem" }}>
            <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>5. Payments & Refunds</h2>
            <p style={{ color: "var(--muted-foreground)", lineHeight: 1.8 }}>
              All purchases are processed through Razorpay. Refund requests must be made within 7 days of purchase
              and are subject to our refund policy. Subscription cancellations take effect at the end of the billing cycle.
            </p>
          </section>

          <section style={{ marginBottom: "2rem" }}>
            <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>6. Creator Terms</h2>
            <p style={{ color: "var(--muted-foreground)", lineHeight: 1.8 }}>
              Verified creators earn 70% of revenue from their content sales. All submissions are subject to
              quality review. Ranko reserves the right to remove content that violates guidelines.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>7. Limitation of Liability</h2>
            <p style={{ color: "var(--muted-foreground)", lineHeight: 1.8 }}>
              Ranko provides exam preparation tools as-is. We do not guarantee exam results or outcomes.
              Our liability is limited to the amount paid by you in the 12 months preceding any claim.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
