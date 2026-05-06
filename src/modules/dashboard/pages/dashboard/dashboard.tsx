import { Link } from 'react-router-dom';
import { Layout, ArrowRight, Globe, Zap, Layers } from 'lucide-react';

/**
 * VibeBuilder Dashboard — replaces the generic template dashboard.
 * Users land here after login and are directed straight to their projects.
 */
export const DashboardPage = () => {
  return (
    <main className="flex flex-col w-full gap-10 max-w-5xl mx-auto py-10 px-4">
      {/* Hero */}
      <div className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Welcome to VibeBuilder
        </h1>
        <p className="text-muted-foreground text-base max-w-xl leading-relaxed">
          Your no-code website builder powered by Selise Blocks. Create, design, and publish
          professional websites — without writing a line of code.
        </p>
        <div className="mt-2">
          <Link
            to="/vibebuilder/projects"
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5"
          >
            My Projects
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Feature cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-card border border-border rounded-xl p-6 flex flex-col gap-3 hover:shadow-sm transition-shadow">
          <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center">
            <Layout className="w-5 h-5 text-primary" />
          </div>
          <h3 className="font-semibold text-foreground">Drag & Drop Editor</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Build pages visually. Drag blocks onto the canvas and customize every detail.
          </p>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 flex flex-col gap-3 hover:shadow-sm transition-shadow">
          <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center">
            <Layers className="w-5 h-5 text-primary" />
          </div>
          <h3 className="font-semibold text-foreground">Theme System</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Apply Portfolio, E-commerce, or SaaS themes instantly. Customize fonts, colors, and
            spacing.
          </p>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 flex flex-col gap-3 hover:shadow-sm transition-shadow">
          <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center">
            <Globe className="w-5 h-5 text-primary" />
          </div>
          <h3 className="font-semibold text-foreground">Instant Publishing</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            One click to publish. Your site goes live at{' '}
            <code className="text-xs bg-muted px-1 py-0.5 rounded">/u/your-handle/page-slug</code>.
          </p>
        </div>
      </div>

      {/* Quick links */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h2 className="font-semibold text-base mb-4 text-foreground">Quick Links</h2>
        <div className="flex flex-col gap-3">
          <Link
            to="/vibebuilder/projects"
            className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors group"
          >
            <div className="flex items-center gap-3">
              <Layout className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">My Projects</span>
            </div>
            <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            to="/identity-management"
            className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors group"
          >
            <div className="flex items-center gap-3">
              <Zap className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Team Management</span>
            </div>
            <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </main>
  );
};
