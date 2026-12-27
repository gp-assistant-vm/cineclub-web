import { useState, type FormEvent } from 'react';
import { Film, MailCheck, Sparkles } from 'lucide-react';
import { Button, Card, StatusStamp, Text, TextInput } from '~/components';
import { grantDemoInvite, isSupabaseConfigured, loginWithInvitation } from '~/services';
import type { UserProfile } from '~/types';

export interface LoginPageProps {
  onLoginSuccess: (user: UserProfile) => void;
}

const DEMO_INVITES = [
  { name: 'Alex Rivera', email: 'alex@cineclub.app' },
  { name: 'Maya Lin', email: 'maya@cineclub.app' },
  { name: 'Sam Torres', email: 'sam@cineclub.app' },
];

export const LoginPage = ({ onLoginSuccess }: LoginPageProps) => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await loginWithInvitation(email, name);
    setLoading(false);
    if (res.ok && res.user) {
      onLoginSuccess(res.user);
    } else {
      setError(res.error || 'Unable to sign in.');
    }
  };

  const handleQuickDemo = async (demo: { name: string; email: string }) => {
    setError('');
    setLoading(true);
    const res = await loginWithInvitation(demo.email, demo.name);
    setLoading(false);
    if (res.ok && res.user) {
      onLoginSuccess(res.user);
    } else {
      setError(res.error || 'Unable to sign in.');
    }
  };

  const handleGrantDemo = async () => {
    if (!email.trim()) {
      setError('Enter an email address first to grant a demo invite.');
      return;
    }
    grantDemoInvite(email);
    const displayName = name.trim() || email.split('@')[0];
    const res = await loginWithInvitation(email, displayName);
    if (res.ok && res.user) {
      onLoginSuccess(res.user);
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
            label={isSupabaseConfigured ? 'SUPABASE CONNECTED' : 'DEMO ALLOWLIST'}
            tone={isSupabaseConfigured ? 'sage' : 'accent'}
          />
        </div>

        <Text variant="eyebrow" accent style={{ marginBottom: '4px' }}>
          INVITE-ONLY SCREENINGS
        </Text>
        <Text variant="h1" style={{ marginBottom: '6px' }}>
          Sign in by Invitation
        </Text>
        <Text variant="body" muted style={{ marginBottom: '18px' }}>
          Enter your invited email to reserve theater seats, download PDF passes, and post movie events.
        </Text>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <TextInput
            label="Invited Email"
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <TextInput
            label="Display Name"
            type="text"
            required
            placeholder="e.g. Alex Rivera"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          {error && (
            <div className="cc-error-box" role="alert">
              {error}
            </div>
          )}

          <Button
            type="submit"
            title={loading ? 'Checking invitation...' : 'Enter CineClub'}
            fullWidth
            disabled={loading}
            icon={<MailCheck size={18} />}
          />

          {!isSupabaseConfigured && (
            <Button
              type="button"
              variant="secondary"
              size="s"
              title="Grant Demo Invite for This Email"
              fullWidth
              onClick={handleGrantDemo}
              icon={<Sparkles size={15} />}
            />
          )}
        </form>

        <div className="cc-demo-divider">
          <span>Quick Switch Invited Members</span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {DEMO_INVITES.map((d) => (
            <button
              key={d.email}
              type="button"
              className="cc-filter-pill"
              onClick={() => handleQuickDemo(d)}
            >
              {d.name}
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
};
