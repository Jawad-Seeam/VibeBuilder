import { useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { AlertTriangle, Layout } from 'lucide-react';
import { useGetLoginOptions } from '@/modules/auth/hooks/use-auth';
import { useAuthState } from '@/state/client-middleware';

export const AuthLayout = () => {
  const { isLoading, error: loginOptionsError } = useGetLoginOptions();
  const navigate = useNavigate();
  const location = useLocation();
  const { isMounted, isAuthenticated } = useAuthState();

  useEffect(() => {
    if (isAuthenticated && !location.pathname.includes('/verify-mfa')) {
      navigate('/');
    }
  }, [isAuthenticated, navigate, location.pathname]);

  if (!isMounted) return null;

  const is404Error = (error: any) => {
    return (
      error?.message?.includes('HTTP 404') ||
      error?.message?.includes('HTTP 403') ||
      error?.message?.includes('HTTP 406') ||
      error?.message?.includes('HTTP 424') ||
      error?.response?.status === 404 ||
      error?.response?.status === 403 ||
      error?.response?.status === 406 ||
      error?.response?.status === 424 ||
      error?.status === 404 ||
      error?.status === 403 ||
      error?.status === 406 ||
      error?.status === 424
    );
  };

  const is500Error = (error: any) => {
    const status = error?.response?.status || error?.status;
    if (status && status >= 500 && status < 600) return true;
    if (error?.message) {
      const httpMatch = error.message.match(/HTTP (\d{3})/);
      if (httpMatch) {
        const s = parseInt(httpMatch[1], 10);
        return s >= 500 && s < 600;
      }
    }
    return false;
  };

  const renderAuthContent = () => {
    if (is404Error(loginOptionsError)) {
      return (
        <div className="w-full max-w-md mx-auto">
          <div className="rounded-xl border border-red-200 bg-red-50 p-8">
            <div className="mb-4 flex justify-center">
              <div className="rounded-full bg-red-100 p-3">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
            </div>
            <div className="text-center space-y-3">
              <h2 className="text-xl font-bold text-red-900">Incorrect Project Key</h2>
              <p className="text-sm text-red-700 leading-relaxed">
                Your project is not set up in Selise Blocks Cloud. Create a project at{' '}
                <a href="https://cloud.seliseblocks.com" className="font-semibold underline" target="_blank" rel="noopener noreferrer">
                  cloud.seliseblocks.com
                </a>
                , then update your <code className="px-1.5 py-0.5 rounded bg-red-100 text-red-800 font-mono text-xs">.env</code> file.
              </p>
            </div>
          </div>
        </div>
      );
    }

    if (is500Error(loginOptionsError)) {
      return (
        <div className="w-full max-w-md mx-auto">
          <div className="rounded-xl border border-orange-200 bg-orange-50 p-8">
            <div className="mb-4 flex justify-center">
              <div className="rounded-full bg-orange-100 p-3">
                <AlertTriangle className="h-6 w-6 text-orange-600" />
              </div>
            </div>
            <div className="text-center space-y-3">
              <h2 className="text-xl font-bold text-orange-900">Services Temporarily Unavailable</h2>
              <p className="text-sm text-orange-700">Everything will be back to normal soon.</p>
            </div>
          </div>
        </div>
      );
    }

    return <Outlet />;
  };

  if (isLoading) return null;

  return (
    <div className="w-full flex-1 min-h-screen flex items-center justify-center bg-background text-foreground font-sans selection:bg-indigo-100 px-6 py-12">
      <div className="w-full max-w-[400px] mx-auto">
        {/* Minimal Notion-style container */}
        <div className="bg-card rounded-xl border border-border shadow-sm p-8">
          {renderAuthContent()}
        </div>
        
        {/* Minimal footer link */}
        <div className="mt-8 text-center">
          <a href="/" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
            &larr; Back to VibeBuilder
          </a>
        </div>
      </div>
    </div>
  );
};
