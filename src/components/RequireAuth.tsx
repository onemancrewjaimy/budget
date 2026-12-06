import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { isAllowedEmail } from '../config';
import { useAuth } from '../hooks/useAuth';
import { IconLogOut } from './Icons';
import { Logo } from './Logo';
import { Button } from './ui';

export function FullScreenLoader() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-bg" aria-busy="true">
      <div className="animate-pulse">
        <Logo size="lg" />
      </div>
      <p className="text-sm text-muted">Even laden…</p>
    </div>
  );
}

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading, signOut } = useAuth();
  const location = useLocation();

  if (loading) return <FullScreenLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  if (!isAllowedEmail(user.email)) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-bg px-4">
        <div className="w-full max-w-sm rounded-[28px] border border-line bg-card p-7 text-center">
          <div className="flex justify-center">
            <Logo />
          </div>
          <h1 className="mt-6 font-display text-2xl font-bold">Geen toegang</h1>
          <p className="mt-2 text-[15px] text-muted">
            Het account <strong className="text-ink">{user.email}</strong> heeft geen toegang tot Ons Potje.
          </p>
          <Button className="mt-6" block onClick={() => void signOut()}>
            <IconLogOut /> Uitloggen
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
