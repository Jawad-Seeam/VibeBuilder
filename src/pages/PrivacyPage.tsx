import { Link } from 'react-router-dom';
import { Layout, Shield } from 'lucide-react';

const sections = [
  {
    title: '1. Information we collect',
    content: [
      'We collect information you provide directly: your name, email address, and password when you create an account.',
      'We automatically collect certain usage data when you use our service, including your IP address, browser type, pages visited, and features used.',
      'We collect the content you create and publish through VibeBuilder, including page layouts, text, images, and configuration settings.',
    ],
  },
  {
    title: '2. How we use your information',
    content: [
      'To provide, maintain, and improve the VibeBuilder service.',
      'To send you transactional emails such as account confirmations and password resets.',
      'To communicate product updates and feature announcements (you can opt out at any time).',
      'To protect the security and integrity of the platform.',
    ],
  },
  {
    title: '3. Data storage',
    content: [
      'All your data is stored securely on Selise Blocks cloud infrastructure.',
      'We use industry-standard encryption in transit (TLS) and at rest.',
      'Published pages are served from a global CDN for performance and availability.',
    ],
  },
  {
    title: '4. Data sharing',
    content: [
      'We do not sell your personal data to third parties.',
      'We may share data with trusted service providers who help us operate the platform, under strict confidentiality agreements.',
      'We may disclose information if required by law or to protect the rights and safety of our users.',
    ],
  },
  {
    title: '5. Cookies',
    content: [
      'We use essential cookies to maintain your session and authentication state.',
      'We use analytics cookies to understand how users interact with our service and improve it.',
      'You can disable cookies in your browser settings, though this may affect functionality.',
    ],
  },
  {
    title: '6. Your rights',
    content: [
      'Access: You can request a copy of the personal data we hold about you.',
      'Correction: You can update your profile information directly in your Account Settings.',
      'Deletion: You can request deletion of your account and associated data by contacting support.',
      'Portability: You can export your project data at any time using the Download Project feature in the editor.',
    ],
  },
  {
    title: '7. Data retention',
    content: [
      'We retain your account data for as long as your account remains active.',
      'If you delete your account, we will remove your personal data within 30 days, except where required by law.',
    ],
  },
  {
    title: '8. Changes to this policy',
    content: [
      'We may update this Privacy Policy from time to time. We will notify you of significant changes via email or an in-app notification.',
      'Continued use of the service after changes constitutes acceptance of the updated policy.',
    ],
  },
  {
    title: '9. Contact',
    content: [
      'For privacy-related questions or requests, contact us at: privacy@vibebuilder.app',
    ],
  },
];

export const PrivacyPage = () => {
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
            <Link to="/about" className="text-sm text-muted-foreground hover:text-foreground transition-colors">About</Link>
          </div>
        </div>
      </nav>

      {/* Header */}
      <section className="pt-20 pb-12 px-6 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
          <Shield className="w-3 h-3" /> Legal
        </div>
        <h1 className="text-4xl font-bold tracking-tight mb-4">Privacy Policy</h1>
        <p className="text-muted-foreground leading-relaxed">
          Last updated: <span className="text-foreground font-medium">May 6, 2025</span>
        </p>
        <p className="text-muted-foreground leading-relaxed mt-3">
          VibeBuilder ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your information when you use our service.
        </p>
      </section>

      {/* Divider */}
      <div className="max-w-3xl mx-auto px-6">
        <div className="border-t border-border" />
      </div>

      {/* Sections */}
      <section className="py-10 px-6 max-w-3xl mx-auto">
        <div className="flex flex-col gap-10">
          {sections.map((section) => (
            <div key={section.title}>
              <h2 className="text-lg font-semibold text-foreground mb-3">{section.title}</h2>
              <ul className="flex flex-col gap-2">
                {section.content.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground leading-relaxed">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 border-t border-border bg-muted/20 mt-10">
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
