import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function ContactPage() {
  return (
    <div className="min-h-screen" style={{ background: "var(--background)" }}>
      <Navbar />
      <main className="container" style={{ paddingTop: "120px", paddingBottom: "80px" }}>
        <h1 className="gradient-text" style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>Contact Us</h1>
        <p style={{ color: "var(--muted-foreground)", marginBottom: "3rem" }}>
          Have questions or need support? We&apos;re here to help.
        </p>

        <div style={{ maxWidth: "800px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "2rem" }}>
          <div className="glass-card" style={{ padding: "2rem" }}>
            <h3 style={{ fontSize: "1.2rem", marginBottom: "0.5rem" }}>Email Support</h3>
            <p style={{ color: "var(--muted-foreground)", marginBottom: "1rem" }}>
              For general inquiries and support
            </p>
            <a href="mailto:support@ranko.app" style={{ color: "var(--primary)", fontWeight: 600 }}>
              support@ranko.app
            </a>
          </div>

          <div className="glass-card" style={{ padding: "2rem" }}>
            <h3 style={{ fontSize: "1.2rem", marginBottom: "0.5rem" }}>Creator Support</h3>
            <p style={{ color: "var(--muted-foreground)", marginBottom: "1rem" }}>
              For content creators and partners
            </p>
            <a href="mailto:creators@ranko.app" style={{ color: "var(--primary)", fontWeight: 600 }}>
              creators@ranko.app
            </a>
          </div>

          <div className="glass-card" style={{ padding: "2rem" }}>
            <h3 style={{ fontSize: "1.2rem", marginBottom: "0.5rem" }}>Business Inquiries</h3>
            <p style={{ color: "var(--muted-foreground)", marginBottom: "1rem" }}>
              For partnerships and collaborations
            </p>
            <a href="mailto:business@ranko.app" style={{ color: "var(--primary)", fontWeight: 600 }}>
              business@ranko.app
            </a>
          </div>
        </div>

        <div className="glass-card" style={{ padding: "2rem", marginTop: "3rem", maxWidth: "600px" }}>
          <h3 style={{ fontSize: "1.2rem", marginBottom: "1rem" }}>Office Hours</h3>
          <p style={{ color: "var(--muted-foreground)", lineHeight: 1.8 }}>
            Monday to Friday: 9:00 AM - 6:00 PM IST<br />
            Saturday: 10:00 AM - 2:00 PM IST<br />
            Sunday: Closed
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
