import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glass-card rounded-none border-t-0 border-x-0">
        <div className="container h-16 flex items-center justify-between">
          <div className="text-xl font-extrabold tracking-tight">
            RANKO<span className="text-primary">.APP</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="#features" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">அம்சங்கள்</Link>
            <Link href="#exams" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">தேர்வுகள்</Link>
            <Link href="/login" className="button-primary text-sm py-2">தொடங்குங்கள்</Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 overflow-hidden">
        <div className="container relative">
          <div className="max-w-3xl space-y-6 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Tamil Nadu's #1 Preparation Tool
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold leading-[1.1]">
              வெற்றிக்கான <span className="gradient-text">அதிவேக வழி</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-xl">
              TNPSC, TNUSRB, TET போன்ற தமிழ்நாடு அரசு தேர்வுகளில் வெற்றிபெற வடிவமைக்கப்பட்ட அதிநவீன தளம். தினமும் 10 நிமிடங்கள், உங்கள் கனவு வேலை உங்கள் கையில்.
            </p>
            <div className="flex flex-wrap gap-4 pt-4">
              <Link href="/login" className="button-primary text-lg px-8 py-4">இலவசமாகத் தொடங்குங்கள்</Link>
              <button className="px-8 py-4 rounded-xl border border-border font-semibold hover:bg-muted transition-all">ஆப் தரவிறக்கம்</button>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-20">
            {[
              { label: 'மாணவர்கள்', value: '50,000+' },
              { label: 'வினாக்கள்', value: '25,000+' },
              { label: 'மாதிரித் தேர்வுகள்', value: '500+' },
              { label: 'வெற்றி விகிதம்', value: '92%' },
            ].map((stat, i) => (
              <div key={i} className="glass-card p-6 text-center animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="text-2xl font-bold gradient-text">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Ambient background blur */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] -z-10 opacity-30"></div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-10 mt-20">
        <div className="container flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-lg font-bold">RANKO</div>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms of Service</Link>
            <Link href="/contact">Contact</Link>
          </div>
          <div className="text-sm text-muted-foreground">© 2024 Ranko Technologies. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}
