import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ForgotpasswordForm } from '@/modules/auth/components/forgot-password';
import { Layout } from 'lucide-react';
import { Button } from '@/components/ui-kit/button';

export const ForgotPasswordPage = () => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2.5 mb-2">
        <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center">
          <Layout className="w-4.5 h-4.5 text-white" />
        </div>
        <span className="font-bold text-xl tracking-tight">VibeBuilder</span>
      </div>
      <div>
        <div className="text-2xl font-bold text-high-emphasis">{t('FORGOT_YOUR_PASSWORD')}</div>
        <div className="flex gap-1 mt-1">
          <div className="text-sm font-normal text-medium-emphasis">
            {t('ENTER_YOUR_REGISTERED_EMAIL')}
          </div>
        </div>
      </div>
      <ForgotpasswordForm />
      <Link to={'/login'}>
        <Button className="font-extrabold text-primary w-full" size="lg" variant="ghost">
          {t('GO_TO_LOGIN')}
        </Button>
      </Link>
    </div>
  );
};
