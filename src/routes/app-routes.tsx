import { Routes, Route, Navigate } from 'react-router-dom';
import { MarketingPage } from '@/pages/MarketingPage';
import { AboutPage } from '@/pages/AboutPage';
import { PrivacyPage } from '@/pages/PrivacyPage';
import { DebugGateway } from '@/pages/DebugGateway';
import { PublicPage } from '@/pages/PublicPage';
import { ProjectsList } from '@/pages/vibebuilder/ProjectsList';
import { ProjectPages } from '@/pages/vibebuilder/ProjectPages';
import { PageEditor } from '@/pages/vibebuilder/PageEditor';
import { ProfilePage } from '@/pages/ProfilePage';
import { DashboardPage } from '@/modules/dashboard';
import { NotFoundPage, ServiceUnavailablePage } from '@/modules/error-view';
import { UsersTablePage } from '@/modules/iam';
import { MainLayout } from '@/layout/main-layout/main-layout';
import { AuthRoutes } from './auth.route';
import { Guard } from '@/state/store/auth/guard';
import { ClientMiddleware } from '@/state/client-middleware';
import { ThemeProvider } from '@/styles/theme/theme-provider';
import { SidebarProvider } from '@/components/ui-kit/sidebar';
import { Toaster } from '@/components/ui-kit/toaster';
import { useLanguageContext } from '@/i18n/language-context';
import { LoadingOverlay } from '@/components/core';

export const AppRoutes = () => {
  const { isLoading } = useLanguageContext();

  if (isLoading) {
    return <LoadingOverlay />;
  }
  return (
    <div className="min-h-screen bg-background font-sans antialiased relative">
      <ClientMiddleware>
        <ThemeProvider>
          <SidebarProvider>
            <Routes>
              {/* Public routes — no auth required */}
              <Route path="/" element={<MarketingPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/u/:handle/:slug" element={<PublicPage />} />
              {AuthRoutes}

              {/* Protected app routes */}
              <Route
                element={
                  <Guard>
                    <MainLayout />
                  </Guard>
                }
              >
                {/* Redirect /dashboard to VibeBuilder projects */}
                <Route path="/dashboard" element={<Navigate to="/vibebuilder/projects" replace />} />

                {/* VibeBuilder core */}
                <Route path="/vibebuilder/projects" element={<ProjectsList />} />
                <Route path="/vibebuilder/projects/:projectId/pages" element={<ProjectPages />} />
                <Route path="/vibebuilder/pages/:pageId/edit" element={<PageEditor />} />

                {/* IAM */}
                <Route path="/identity-management" element={<UsersTablePage />} />

                {/* Utility */}
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/debug/gateway" element={<DebugGateway />} />
                <Route path="/503" element={<ServiceUnavailablePage />} />
                <Route path="/404" element={<NotFoundPage />} />
              </Route>

              {/* Catch-all — redirect unknown routes to home */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </SidebarProvider>
        </ThemeProvider>
      </ClientMiddleware>
      <Toaster />
    </div>
  );
};
