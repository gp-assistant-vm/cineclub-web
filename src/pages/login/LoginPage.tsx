import { useEffect, useState, type FormEvent } from 'react';
import { Film, KeyRound, MailCheck, UserCheck } from 'lucide-react';
import { Button, Card, StatusStamp, Text, TextInput } from '~/components';
import { useI18n } from '~/i18n';
import {
  completeInvitedProfile,
  isSupabaseConfigured,
  loginWithEmailPassword,
  lookupInviteToken,
} from '~/services';
import type { UserProfile } from '~/types';

export interface LoginPageProps {
  onLoginSuccess: (user: UserProfile) => void;
}

export const LoginPage = ({ onLoginSuccess }: LoginPageProps) => {
  const { lang, setLang, t } = useI18n();
  const [mode, setMode] = useState<'login' | 'onboard'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('invite');
    if (!token) return;

    setLoading(true);
    lookupInviteToken(token).then((res) => {
      setLoading(false);
      if (res.ok && res.email) {
        setEmail(res.email);
        if (res.fullName) setFullName(res.fullName);
        if (res.status === 'active') {
          setMode('login');
          setInfo(t('login.alreadyActiveInfo'));
        } else {
          setMode('onboard');
          setInfo(t('login.inviteVerifiedInfo'));
        }
      } else {
        setError(res.error || 'Invalid invitation link.');
      }
    });
  }, []);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    const res = await loginWithEmailPassword(email, password);
    setLoading(false);

    if (res.needsOnboarding && res.email) {
      setEmail(res.email);
      setMode('onboard');
      setInfo(t('login.firstTimeInfo'));
      return;
    }

    if (res.ok && res.user) {
      onLoginSuccess(res.user);
    } else {
      setError(res.error || 'Unable to sign in.');
    }
  };

  const handleOnboard = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError(t('login.passwordMismatch'));
      return;
    }
    setLoading(true);
    const res = await completeInvitedProfile({ email, fullName, password });
    setLoading(false);

    if (res.ok && res.user) {
      window.history.replaceState({}, '', window.location.pathname);
      onLoginSuccess(res.user);
    } else {
      setError(res.error || 'Could not complete profile.');
    }
  };

  return (
    <div className="cc-login-wrap">
      <Card elevated style={{ width: '100%', maxWidth: '420px', padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Film size={22} color="#f5c518" />
            <Text variant="h2">CineClub</Text>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              type="button"
              className="cc-filter-pill"
              style={{ padding: '3px 8px', fontSize: '0.7rem' }}
              onClick={() => setLang(lang === 'es' ? 'en' : 'es')}
            >
              {lang.toUpperCase()}
            </button>
            <StatusStamp
              label={isSupabaseConfigured ? t('login.badgeConnected') : t('login.badgeDemo')}
              tone={isSupabaseConfigured ? 'sage' : 'accent'}
            />
          </div>
        </div>

        {mode === 'login' ? (
          <>
            <Text variant="eyebrow" accent style={{ marginBottom: '4px' }}>
              {t('login.eyebrow')}
            </Text>
            <Text variant="h1" style={{ marginBottom: '6px' }}>
              {t('login.title')}
            </Text>
            <Text variant="body" muted style={{ marginBottom: '18px' }}>
              {t('login.subtitle')}
            </Text>

            {info && (
              <div style={{ marginBottom: '12px' }}>
                <StatusStamp label={info} tone="sage" />
              </div>
            )}

            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <TextInput
                label={t('login.emailLabel')}
                type="email"
                required
                placeholder={t('login.emailPlaceholder')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <TextInput
                label={t('login.passwordLabel')}
                type="password"
                placeholder={t('login.passwordPlaceholder')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              {error && (
                <div className="cc-error-box" role="alert">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                title={loading ? t('login.submitting') : t('login.submit')}
                fullWidth
                disabled={loading}
                icon={<KeyRound size={17} />}
              />
            </form>
          </>
        ) : (
          <>
            <Text variant="eyebrow" accent style={{ marginBottom: '4px' }}>
              {t('login.onboardEyebrow')}
            </Text>
            <Text variant="h1" style={{ marginBottom: '6px' }}>
              {t('login.onboardTitle')}
            </Text>
            <Text variant="body" muted style={{ marginBottom: '16px' }}>
              {t('login.onboardSubtitle')} <strong>{email}</strong>.
            </Text>

            {info && (
              <div style={{ marginBottom: '12px' }}>
                <StatusStamp label={info} tone="sage" />
              </div>
            )}

            <form onSubmit={handleOnboard} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <TextInput
                label={t('login.fullNameLabel')}
                type="text"
                required
                placeholder={t('login.fullNamePlaceholder')}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
              <TextInput
                label={t('login.createPasswordLabel')}
                type="password"
                required
                minLength={6}
                placeholder={t('login.createPasswordPlaceholder')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <TextInput
                label={t('login.confirmPasswordLabel')}
                type="password"
                required
                minLength={6}
                placeholder={t('login.confirmPasswordPlaceholder')}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />

              {error && (
                <div className="cc-error-box" role="alert">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                title={loading ? t('login.activating') : t('login.activateBtn')}
                fullWidth
                disabled={loading}
                icon={<UserCheck size={17} />}
              />
              <Button
                type="button"
                variant="ghost"
                size="s"
                title={t('login.backBtn')}
                fullWidth
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                icon={<MailCheck size={15} />}
              />
            </form>
          </>
        )}
      </Card>
    </div>
  );
};
