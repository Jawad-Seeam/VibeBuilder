import { Link } from 'react-router-dom';
import { Layout, Zap, Globe, Shield, Users, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui-kit/button';

const team = [
  { name: 'Selise Blocks', role: 'Infrastructure & Backend', emoji: '⚙️' },
  { name: 'VibeBuilder Team', role: 'Product & Design', emoji: '🎨' },
  { name: 'Open Source', role: 'Community & Libraries', emoji: '🌍' },
];

const values = [
  {
    icon: <Zap className="w-5 h-5 text-indigo-500" />,
    title: 'Speed first',
    desc: 'From first login to first publish in under five minutes. Every design decision optimizes for momentum.',
  },
  {
    icon: <Globe className="w-5 h-5 text-indigo-500" />,
    title: 'Built for everyone',
    desc: 'No-code foundations, code-ready architecture. Designers, developers, and founders all feel at home.',
  },
  {
    icon: <Shield className="w-5 h-5 text-indigo-500" />,
    title: 'Data you own',
    desc: 'Your layouts, your content, your call. We store everything on Selise Blocks — with zero vendor lock-in.',
  },
  {
    icon: <Users className="w-5 h-5 text-indigo-500" />,
    title: 'Team-scale ready',
    desc: 'Built for multi-project, multi-page workflows. Invite your team and collaborate without friction.',
  },
];

export const AboutPage = () => {
  return (
    <div className="w-full min-h-screen bg-background text-foreground font-sans">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Layout className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-lg tracking-tight">VibeBuilder</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Home</Link>
            <Link to="/privacy" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Privacy</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-24 pb-16 px-6 max-w-3xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 text-xs font-semibold px-3 py-1.5 rounded-full mb-8">
          Our story
        </div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight leading-tight mb-6">
          We believe the web should be{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-600">
            beautiful by default.
          </span>
        </h1>
        <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
          VibeBuilder started with a simple question: why does building a professional website still require writing code, fighting config files, or paying thousands for a developer?
        </p>
      </section>

      {/* Mission */}
      <section className="py-20 border-y border-border bg-card/50">
        <div className="max-w-4xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold tracking-tight mb-4">Our mission</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                VibeBuilder democratizes professional web design. We give anyone — from solo freelancers to lean startup teams — the tools that used to cost tens of thousands of dollars and weeks of development time.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                We power this on top of <strong className="text-foreground">Selise Blocks</strong>, a professional-grade cloud backend that handles your data, media, and APIs — so you focus on design, not infrastructure.
              </p>
            </div>
            <div className="bg-card rounded-2xl border border-border p-8">
              <div className="flex flex-col gap-6">
                {[
                  { label: 'Pages published', value: '10K+' },
                  { label: 'Projects created', value: '4K+' },
                  { label: 'Uptime', value: '99.9%' },
                ].map((stat) => (
                  <div key={stat.label} className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">{stat.label}</span>
                    <span className="text-2xl font-bold text-foreground">{stat.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold tracking-tight mb-3">What we stand for</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">Four principles that guide every decision we make.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {values.map((v) => (
              <div key={v.title} className="p-6 rounded-2xl bg-card border border-border hover:border-indigo-500/40 transition-colors">
                <div className="w-10 h-10 bg-background rounded-lg border border-border flex items-center justify-center mb-4">
                  {v.icon}
                </div>
                <h3 className="font-semibold text-base mb-2">{v.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Built on */}
      <section className="py-20 border-y border-border bg-card/50 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight mb-3">Built with the best</h2>
            <p className="text-muted-foreground">The infrastructure and people behind VibeBuilder.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {team.map((t) => (
              <div key={t.name} className="p-6 rounded-2xl bg-background border border-border text-center">
                <div className="text-3xl mb-3">{t.emoji}</div>
                <div className="font-semibold text-foreground">{t.name}</div>
                <div className="text-sm text-muted-foreground mt-1">{t.role}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold tracking-tight mb-4">Ready to build something?</h2>
          <p className="text-muted-foreground mb-8">Join thousands of creators who ship beautiful sites with VibeBuilder.</p>
          <Link to="/signup">
            <Button size="lg" className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 h-12 text-base font-medium shadow-sm flex items-center gap-2 mx-auto group">
              Get started free
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 border-t border-border bg-muted/20">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <span>© {new Date().getFullYear()} VibeBuilder. Built on Selise Blocks.</span>
          <div className="flex gap-6">
            <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
            <Link to="/about" className="hover:text-foreground transition-colors">About</Link>
            <Link to="/privacy" className="hover:text-foreground transition-colors">Privacy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
