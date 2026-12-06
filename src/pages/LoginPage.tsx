import { useState, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { IconCheck } from '../components/Icons';
import { Logo } from '../components/Logo';
import { FullScreenLoader } from '../components/RequireAuth';
import { AvatarPair, Button, ErrorBanner, Field, TextInput } from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import { errorMessage } from '../lib/errors';

export default function LoginPage() {
  const { user, loading, signIn, resetPassword } = useAuth();
  const location = useLocation();
  const [mode, setMode] = useState<'login' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  if (loading) return <FullScreenLoader />;
  if (user) {
    const from = (location.state as { from?: string } | null)?.from;
    return <Navigate to={from && from !== '/login' ? from : '/'} replace />;
  }

  const switchMode = (m: 'login' | 'reset') => {
    setMode(m);
    setError(null);
    setInfo(null);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (!email.trim()) return setError('Vul je e-mailadres in.');
    if (mode === 'login' && !password) return setError('Vul je wachtwoord in.');
    setBusy(true);
    try {
      if (mode === 'login') {
        await signIn(email, password);
      } else {
        await resetPassword(email);
        setInfo('Check je mail! Als dit adres bij ons bekend is, staat er een link klaar om je wachtwoord opnieuw in te stellen.');
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-bg px-4 pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]">
      <div className="w-full max-w-sm py-10">
        <div className="mb-8 flex flex-col items-center text-center">
          <Logo size="lg" />
          <div className="mt-6">
            <AvatarPair />
          </div>
          <p className="mt-3 text-[15px] text-muted">Het gedeelde budget van Jaimy &amp; Manouk</p>
        </div>

        <form onSubmit={submit} noValidate className="space-y-5 rounded-[28px] border border-line bg-card p-6 md:p-7">
          <h1 className="font-display text-2xl font-bold">{mode === 'login' ? 'Inloggen' : 'Wachtwoord vergeten'}</h1>
          {mode === 'reset' && (
            <p className="-mt-2 text-sm text-muted">Vul je e-mailadres in, dan sturen we je een link om een nieuw wachtwoord in te stellen.</p>
          )}
          <Field label="E-mailadres">
            <TextInput
              type="email"
              autoComplete="email"
              inputMode="email"
              autoCapitalize="none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="naam@voorbeeld.nl"
            />
          </Field>
          {mode === 'login' && (
            <Field label="Wachtwoord">
              <TextInput
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </Field>
          )}
          {error && <ErrorBanner message={error} />}
          {info && (
            <div role="status" className="flex items-start gap-3 rounded-2xl bg-[#E3EDE6] px-4 py-3 text-sm">
              <IconCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <span>{info}</span>
            </div>
          )}
          <Button type="submit" block disabled={busy}>
            {busy ? 'Even geduld…' : mode === 'login' ? 'Inloggen' : 'Stuur reset-link'}
          </Button>
          <button
            type="button"
            onClick={() => switchMode(mode === 'login' ? 'reset' : 'login')}
            className="min-h-11 w-full text-sm font-medium text-primary hover:underline"
          >
            {mode === 'login' ? 'Wachtwoord vergeten?' : 'Terug naar inloggen'}
          </button>
        </form>
      </div>
    </div>
  );
}
