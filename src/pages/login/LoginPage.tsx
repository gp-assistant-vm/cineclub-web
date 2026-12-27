import { useEffect, useState, type FormEvent } from 'react';
import { Film, KeyRound, MailCheck, UserCheck } from 'lucide-react';
import { Button, Card, StatusStamp, Text, TextInput } from '~/components';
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
          setInfo('Your account is already active. Sign in with your password.');
        } else {
          setMode('onboard');
          setInfo('Invitation verified! Complete your profile and create a password.');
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
      setInfo('First time signing in! Complete your profile and set a password.');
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
      setError('Passwords do not match.');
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
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Film size={22} color="#f5c518" />
            <Text variant="h2">CineClub</Text>
          </div>
          <StatusStamp
            label={isSupabaseConfigured ? 'SUPABASE CONNECTED' : 'DEMO MODE'}
            tone={isSupabaseConfigured ? 'sage' : 'accent'}
          />
        </div>

        {mode === 'login' ? (
          <>
            <Text variant="eyebrow" accent style={{ marginBottom: '4px' }}>
              INVITE-ONLY SCREENINGS
            </Text>
            <Text variant="h1" style={{ marginBottom: '6px' }}>
              Member Sign In
            </Text>
            <Text variant="body" muted style={{ marginBottom: '18px' }}>
              Sign in with your invited email. First-time invitees will be guided to complete their profile.
            </Text>

            {info && (
              <div style={{ marginBottom: '12px' }}>
                <StatusStamp label={info} tone="sage" />
              </div>
            )}

            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <TextInput
                label="Invited Email"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <TextInput
                label="Password"
                type="password"
                placeholder="Leave blank if first time accepting invite"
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
                title={loading ? 'Signing in...' : 'Sign In'}
                fullWidth
                disabled={loading}
                icon={<KeyRound size={17} />}
              />
            </form>
          </>
        ) : (
          <>
            <Text variant="eyebrow" accent style={{ marginBottom: '4px' }}>
              ACCEPT INVITATION
            </Text>
            <Text variant="h1" style={{ marginBottom: '6px' }}>
              Complete Your Profile
            </Text>
            <Text variant="body" muted style={{ marginBottom: '16px' }}>
              Set your display name and password for <strong>{email}</strong>.
            </Text>

            {info && (
              <div style={{ marginBottom: '12px' }}>
                <StatusStamp label={info} tone="sage" />
              </div>
            )}

            <form onSubmit={handleOnboard} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <TextInput
                label="Full Name"
                type="text"
                required
                placeholder="e.g. Alex Rivera"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
              <TextInput
                label="Create Password"
                type="password"
                required
                minLength={6}
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <TextInput
                label="Confirm Password"
                type="password"
                required
                minLength={6}
                placeholder="Re-enter password"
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
                title={loading ? 'Activating...' : 'Activate & Enter CineClub'}
                fullWidth
                disabled={loading}
                icon={<UserCheck size={17} />}
              />
              <Button
                type="button"
                variant="ghost"
                size="s"
                title="Back to Sign In"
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
