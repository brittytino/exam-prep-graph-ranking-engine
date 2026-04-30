import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen" style={{ background: "var(--background)" }}>
      <Navbar />
      <main className="container" style={{ paddingTop: "120px", paddingBottom: "80px" }}>
        <h1 className="gradient-text" style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>Privacy Policy</h1>
        <p style={{ color: "var(--muted-foreground)", marginBottom: "2rem" }}>Last updated: April 2026</p>

        <div style={{ maxWidth: "800px" }}>
          <section style={{ marginBottom: "2rem" }}>
            <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>1. Information We Collect</h2>
            <p style={{ color: "var(--muted-foreground)", lineHeight: 1.8 }}>
              We collect information you provide directly, such as your email address, name, and exam preferences.
              We also collect usage data including test scores, study patterns, and engagement metrics to personalize your experience.
            </p>
          </section>

          <section style={{ marginBottom: "2rem" }}>
            <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>2. How We Use Your Information</h2>
            <p style={{ color: "var(--muted-foreground)", lineHeight: 1.8 }}>
              Your information is used to deliver personalized exam preparation, track progress, generate analytics,
              process payments, and improve our services. We never sell your personal data to third parties.
            </p>
          </section>

          <section style={{ marginBottom: "2rem" }}>
            <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>3. Data Security</h2>
            <p style={{ color: "var(--muted-foreground)", lineHeight: 1.8 }}>
              We implement industry-standard security measures including encryption, secure token authentication,
              and regular security audits to protect your data.
            </p>
          </section>

          <section style={{ marginBottom: "2rem" }}>
            <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>4. Content Protection</h2>
            <p style={{ color: "var(--muted-foreground)", lineHeight: 1.8 }}>
              Study materials are protected with dynamic watermarks containing your identity to prevent unauthorized sharing.
              We employ screen capture detection during tests to maintain exam integrity.
            </p>
          </section>

          <section style={{ marginBottom: "2rem" }}>
            <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>5. Your Rights</h2>
            <p style={{ color: "var(--muted-foreground)", lineHeight: 1.8 }}>
              You have the right to access, modify, or delete your personal data at any time through your account settings.
              Contact us at privacy@ranko.app for any data-related requests.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>6. Contact</h2>
            <p style={{ color: "var(--muted-foreground)", lineHeight: 1.8 }}>
              For privacy concerns, contact us at <a href="mailto:privacy@ranko.app" style={{ color: "var(--primary)" }}>privacy@ranko.app</a>.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
