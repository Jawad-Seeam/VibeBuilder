import { useTranslation } from 'react-i18next';
import { GRANT_TYPES } from '@/constant/auth';
import { Divider } from '@/components/core';
import { SsoSignin } from '../signin-sso';
import { SigninEmail } from '../signin-email';
import { Layout } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useGetLoginOptions, useGetSignupSettings } from '../../hooks/use-auth';

export const Signin = () => {
  const { data: loginOption } = useGetLoginOptions();
  const { data: signupSettings } = useGetSignupSettings();

  const { t } = useTranslation();
  const location = useLocation();
  const ssoError = location.state?.ssoError;

  const passwordGrantAllowed = !!loginOption?.allowedGrantTypes?.includes(GRANT_TYPES.password);
  const socialGrantAllowed =
    !!loginOption?.allowedGrantTypes?.includes(GRANT_TYPES.social) &&
    !!loginOption?.ssoInfo?.length;
  const oidcGrantAllowed = !!loginOption?.allowedGrantTypes?.includes(GRANT_TYPES.oidc);

  const isDivider = passwordGrantAllowed && (socialGrantAllowed || oidcGrantAllowed);

  return (
    <div className="flex flex-col gap-6">
      {/* VibeBuilder Logo */}
      <div className="flex items-center gap-2.5 mb-2">
        <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center">
          <Layout className="w-4.5 h-4.5 text-white" />
        </div>
        <span className="font-bold text-xl tracking-tight">VibeBuilder</span>
      </div>

      <div>
        <div className="text-2xl font-bold text-high-emphasis">{t('LOG_IN')}</div>
        {(signupSettings?.isEmailPasswordSignUpEnabled || signupSettings?.isSSoSignUpEnabled) && (
          <div className="flex items-center gap-1 mt-1">
            <span className="text-sm font-normal text-medium-emphasis">
              {t('DONT_HAVE_ACCOUNT')}
            </span>
            <Link
              to={'/signup'}
              className="text-sm font-bold text-primary hover:text-primary-600 hover:underline"
            >
              {t('SIGN_UP')}
            </Link>
          </div>
        )}
      </div>
      
      {ssoError && (
        <div className="w-full">
          <div className="rounded-lg bg-error-background border border-error p-4">
            <p className="text-xs font-normal text-error-high-emphasis">
              {ssoError}
            </p>
          </div>
        </div>
      )}

      <div className="w-full flex flex-col gap-6">
        {passwordGrantAllowed && <SigninEmail />}
        {isDivider && <Divider text={t('AUTH_OR')} />}
        {socialGrantAllowed && loginOption && <SsoSignin loginOption={loginOption} />}
      </div>
    </div>
  );
};
