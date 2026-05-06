import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthState } from '@/state/client-middleware';
import { ProfileMenu, ThemeSwitcher } from '@/components/core';
import { Button } from '@/components/ui-kit/button';
import {
  ArrowRight, Layout, Palette, Zap, CheckCircle2, ChevronDown,
  Star, Globe, Layers, MousePointer2, Code2
} from 'lucide-react';

const faqs = [
  { q: 'Do I need to know how to code?', a: 'Not at all. VibeBuilder is fully visual — drag blocks, edit text, pick colors. Zero code required.' },
  { q: 'Where is my data stored?', a: 'All page layouts and media are stored on Selise Blocks — a professional cloud backend. No SQL, no Firebase needed.' },
  { q: 'Can I publish my website publicly?', a: 'Yes. Every page gets a public URL at /u/your-handle/page-slug the moment you hit Publish.' },
  { q: 'Can I have multiple pages per website?', a: 'Yes. Each project can have unlimited pages (Home, About, Services, etc.) with independent layouts.' },
  { q: 'Can I apply different themes to different projects?', a: 'Yes. Each project\'s Theme panel is independent — Portfolio for one, SaaS dark for another.' },
];

const testimonials = [
  { name: 'Sarah K.', role: 'Freelance Designer', text: 'I shipped my entire portfolio in under an hour. The theme system is brilliant.', stars: 5 },
  { name: 'Rahul M.', role: 'Startup Founder', text: 'Replaced our landing page builder overnight. The SaaS theme was exactly what we needed.', stars: 5 },
  { name: 'Lena W.', role: 'E-commerce Seller', text: 'Finally a builder that doesn\'t feel like a toy. Real customization without the complexity.', stars: 5 },
];

export const MarketingPage = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const { isAuthenticated } = useAuthState();

  return (
    <div className="w-full flex-1 min-h-screen bg-background text-foreground font-sans scroll-smooth selection:bg-indigo-100">

      {/* ── NAVBAR ────────────────────────────────── */}
      <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Layout className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-lg tracking-tight">VibeBuilder</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#usecases" className="hover:text-foreground transition-colors">Use Cases</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-foreground transition-colors">FAQ</a>
            <Link to="/about" className="hover:text-foreground transition-colors">About</Link>
          </div>
          <div className="flex items-center gap-3">
            <ThemeSwitcher />
            {!isAuthenticated ? (
              <>
                <Link to="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-2">
                  Login
                </Link>
                <Link to="/signup">
                  <Button className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-md px-4 h-9 text-sm font-medium shadow-sm transition-all">
                    Sign up
                  </Button>
                </Link>
              </>
            ) : (
              <ProfileMenu />
            )}
          </div>
        </div>
      </nav>

      {/* ── HERO ──────────────────────────────────── */}
      <section className="pt-28 pb-20 px-6 max-w-4xl mx-auto flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 text-xs font-semibold px-3 py-1.5 rounded-full mb-8">
          <Zap className="w-3 h-3" /> Powered by Selise Blocks
        </div>
        <h1 className="text-5xl md:text-6xl font-bold tracking-tight leading-[1.1] mb-6 mx-auto text-foreground">
          Build websites that <br className="hidden md:block" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-600">
            feel alive.
          </span>
        </h1>
        <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
          The cleanest drag-and-drop website builder. Design your portfolio, SaaS, or store in minutes — then publish it live with one click.
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link to={isAuthenticated ? '/vibebuilder/projects' : '/login'}>
            <Button size="lg" className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-md px-8 h-12 text-base font-medium shadow-sm flex items-center gap-2 group transition-all">
              {isAuthenticated ? 'Go to Projects' : 'Start building free'}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
          <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors underline underline-offset-4">
            See how it works
          </a>
        </div>

        {/* Browser mockup */}
        <div className="mt-20 w-full rounded-2xl border border-border bg-card shadow-2xl overflow-hidden text-left">
          <div className="h-10 border-b border-border flex items-center px-4 gap-2 bg-muted/50">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <div className="w-3 h-3 rounded-full bg-amber-400" />
              <div className="w-3 h-3 rounded-full bg-green-400" />
            </div>
            <div className="ml-4 flex-1 h-5 bg-gray-200 rounded-full max-w-xs text-xs text-gray-400 flex items-center px-3">
              vibebuilder.app/editor
            </div>
          </div>
          <div className="flex" style={{ minHeight: 320 }}>
            {/* Sidebar */}
            <div className="w-52 border-r border-border p-4 bg-background flex flex-col gap-3 hidden md:flex">
              <div className="h-3 bg-muted rounded w-1/2 mb-2" />
              {['Hero Section', 'Text Block', 'Image', 'Gallery', 'Contact Form'].map(b => (
                <div key={b} className="h-8 bg-card border border-border rounded-md flex items-center px-3">
                  <span className="text-xs text-muted-foreground">{b}</span>
                </div>
              ))}
            </div>
            {/* Canvas */}
            <div className="flex-1 p-6 bg-muted/30 flex flex-col gap-4">
              <div className="bg-indigo-500/10 border-2 border-indigo-500/20 border-dashed rounded-xl p-6 text-center">
                <div className="h-5 bg-indigo-500/20 rounded w-2/3 mx-auto mb-3" />
                <div className="h-3 bg-indigo-500/10 rounded w-1/2 mx-auto" />
              </div>
              <div className="bg-background border border-border rounded-xl p-4 flex gap-4">
                <div className="w-24 h-20 bg-muted rounded-lg flex-shrink-0" />
                <div className="flex-1 flex flex-col gap-2 justify-center">
                  <div className="h-3 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted/50 rounded w-full" />
                  <div className="h-3 bg-muted/50 rounded w-2/3" />
                </div>
              </div>
            </div>
            {/* Properties panel */}
            <div className="w-48 border-l border-border p-4 bg-background hidden lg:flex flex-col gap-3">
              <div className="h-3 bg-muted rounded w-3/4 mb-2" />
              {['Background', 'Text Color', 'Padding', 'Alignment'].map(p => (
                <div key={p} className="flex flex-col gap-1">
                  <div className="h-2 bg-muted rounded w-1/2" />
                  <div className="h-6 bg-card border border-border rounded" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ──────────────────────────────── */}
      <section id="features" className="py-24 bg-background border-y border-border">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Everything you need to ship fast</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">VibeBuilder gives you professional results without the professional learning curve.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: <MousePointer2 className="w-5 h-5 text-indigo-600" />, title: 'Drag & Drop Editor', desc: 'Visually build pages. Drag blocks onto the canvas, reorder them, and customize every detail without touching code.' },
              { icon: <Palette className="w-5 h-5 text-indigo-600" />, title: 'Deep Styling Controls', desc: 'Colors, fonts, padding, border radius, alignment — every property of every block is configurable from a clean panel.' },
              { icon: <Layers className="w-5 h-5 text-indigo-600" />, title: 'One-Click Themes', desc: 'Pick Portfolio, E-commerce, or SaaS. Themes set your colors, fonts, and spacing globally — then customize further.' },
              { icon: <Globe className="w-5 h-5 text-indigo-600" />, title: 'Instant Publishing', desc: 'Hit Publish and your site goes live at /u/your-handle/slug — served from Selise Blocks global infrastructure.' },
              { icon: <Code2 className="w-5 h-5 text-indigo-600" />, title: 'JSON-First Architecture', desc: 'Your entire layout is a JSON document. Toggle the code view to edit directly, or let the visual editor do the work.' },
              { icon: <Zap className="w-5 h-5 text-indigo-600" />, title: 'Multi-Page Projects', desc: 'Every project supports unlimited pages — Home, About, Services, Blog — all managed from one dashboard.' },
            ].map((f, i) => (
              <div key={i} className="p-6 rounded-2xl bg-card border border-border hover:border-indigo-500/50 hover:bg-indigo-500/5 transition-colors group">
                <div className="w-10 h-10 bg-background rounded-lg border border-border group-hover:border-indigo-500/30 flex items-center justify-center mb-4 shadow-sm transition-colors">
                  {f.icon}
                </div>
                <h3 className="font-semibold text-base mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

            {/* ── USE CASES ─────────────────────────────── */}
      <section id="usecases" className="py-24 bg-muted/10">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Built for every creator</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">From freelancers to startups, VibeBuilder adapts to your workflow.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { emoji: '🎨', title: 'Portfolios', desc: 'Showcase your work with beautiful galleries, hero sections, and contact forms. Pick the Portfolio theme and customize in minutes.' },
              { emoji: '🛒', title: 'E-commerce', desc: 'Present your products professionally. Add product galleries, CTA buttons, and contact forms — no checkout complexity needed.' },
              { emoji: '🚀', title: 'SaaS & Startups', desc: 'Launch your landing page fast. The SaaS theme gives you a bold, dark, conversion-optimized starting point out of the box.' },
            ].map((uc, i) => (
              <div key={i} className="p-8 rounded-2xl border border-border bg-card hover:shadow-md transition-shadow">
                <div className="text-3xl mb-4">{uc.emoji}</div>
                <h3 className="font-semibold text-lg mb-2">{uc.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{uc.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ──────────────────────────── */}
      <section className="py-24 bg-background border-y border-border">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Loved by creators</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="p-6 rounded-2xl bg-card border border-border flex flex-col gap-4">
                <div className="flex gap-0.5">
                  {Array(t.stars).fill(0).map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-foreground leading-relaxed">"{t.text}"</p>
                <div className="mt-auto">
                  <div className="font-semibold text-sm">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICING ───────────────────────────────── */}
      <section id="pricing" className="py-24 bg-muted/10">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Simple, transparent pricing</h2>
            <p className="text-muted-foreground">Start for free. No credit card required.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="p-8 rounded-2xl bg-card border border-border shadow-sm flex flex-col">
              <h3 className="font-semibold text-xl mb-1">Hobby</h3>
              <p className="text-sm text-muted-foreground mb-4">Perfect for personal projects</p>
              <div className="flex items-baseline gap-1 mb-6">
                <span className="text-4xl font-bold">$0</span>
                <span className="text-muted-foreground">/ forever</span>
              </div>
              <ul className="space-y-3 mb-8 flex-1">
                {['Up to 3 projects', 'All block types', 'Community support', 'VibeBuilder subdomain'].map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-muted-foreground">
                    <CheckCircle2 className="w-4 h-4 text-muted-foreground shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <Link to={isAuthenticated ? '/vibebuilder/projects' : '/login'}>
                <Button variant="outline" className="w-full">Get started free</Button>
              </Link>
            </div>
            <div className="p-8 rounded-2xl bg-foreground text-background shadow-xl flex flex-col relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-indigo-600 text-xs font-bold px-3 py-1.5 rounded-bl-xl tracking-wide text-white">POPULAR</div>
              <h3 className="font-semibold text-xl mb-1">Pro</h3>
              <p className="text-sm opacity-70 mb-4">For serious creators and teams</p>
              <div className="flex items-baseline gap-1 mb-6">
                <span className="text-4xl font-bold">$15</span>
                <span className="opacity-70">/ month</span>
              </div>
              <ul className="space-y-3 mb-8 flex-1">
                {['Unlimited projects & pages', 'Advanced styling + themes', 'Custom domain support', 'Priority support', 'Team collaboration'].map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm opacity-90">
                    <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <Button className="w-full bg-background text-foreground hover:bg-muted font-semibold border border-transparent hover:border-border">Upgrade to Pro</Button>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ───────────────────────────────────── */}
      <section id="faq" className="py-24 bg-background border-t border-border">
        <div className="max-w-2xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Frequently asked questions</h2>
          </div>
          <div className="flex flex-col divide-y divide-border">
            {faqs.map((faq, i) => (
              <div key={i} className="py-5">
                <button
                  className="w-full flex items-center justify-between text-left gap-4 group"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  <span className="font-medium text-base text-foreground group-hover:text-indigo-500 transition-colors">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-muted-foreground shrink-0 transition-transform duration-200 ${openFaq === i ? 'rotate-180' : ''}`}
                  />
                </button>
                {openFaq === i && (
                  <p className="mt-3 text-sm text-muted-foreground leading-relaxed animate-in fade-in slide-in-from-top-1 duration-200">
                    {faq.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FOOTER ────────────────────────────────── */}
      <footer className="py-12 border-t border-border bg-muted/20">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-indigo-600 rounded flex items-center justify-center">
              <Layout className="w-3 h-3 text-white" />
            </div>
            <span className="font-semibold text-sm tracking-tight text-foreground">VibeBuilder</span>
          </div>
          <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} VibeBuilder. Built on Selise Blocks.</p>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
            <Link to="/about" className="hover:text-foreground transition-colors">About</Link>
            <Link to="/privacy" className="hover:text-foreground transition-colors">Privacy</Link>
            {!isAuthenticated && <Link to="/login" className="hover:text-foreground transition-colors">Login</Link>}
            {isAuthenticated && <Link to="/vibebuilder/projects" className="hover:text-foreground transition-colors">Projects</Link>}
          </div>
        </div>
      </footer>
    </div>
  );
};
