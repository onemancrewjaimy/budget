import { useState } from 'react';
import { Link } from 'react-router-dom';
import { IconChevronRight, IconLogOut } from '../components/Icons';
import { Avatar, Button, Card, CardTitle, ErrorBanner, PageHeader, PageSkeleton } from '../components/ui';
import { HOUSEHOLD_ID, PEOPLE } from '../config';
import { useAuth } from '../hooks/useAuth';
import { useHousehold } from '../hooks/useHousehold';
import { errorMessage } from '../lib/errors';

export default function SettingsPage() {
  const { user, signOut } = useAuth();
  const h = useHousehold();
  const [error, setError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  if (h.loading) return <PageSkeleton />;

  const logout = async () => {
    setSigningOut(true);
    try {
      await signOut();
    } catch (err) {
      setError(errorMessage(err));
      setSigningOut(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <PageHeader title="Instellingen" />

      <Link to="/inkomen" className="glass flex items-center gap-4 rounded-[26px] p-5 transition-colors hover:bg-white/[0.08] md:p-6">
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-muted">Inkomen</span>
          <span className="mt-1 block text-[15px]">Salaris, vaste klanten en facturen beheer je nu op de pagina Inkomen.</span>
        </span>
        <IconChevronRight className="h-5 w-5 shrink-0 text-muted" />
      </Link>

      <Card className="mt-4">
        <CardTitle>Account</CardTitle>
        <div className="flex items-center gap-3">
          <Avatar person={h.me} />
          <div className="min-w-0">
            <p className="font-semibold">{PEOPLE[h.me].name}</p>
            <p className="truncate text-sm text-muted">{user?.email}</p>
          </div>
        </div>
        {error && (
          <div className="mt-4">
            <ErrorBanner message={error} />
          </div>
        )}
        <Button variant="secondary" className="mt-5" onClick={logout} disabled={signingOut}>
          <IconLogOut /> {signingOut ? 'Uitloggen…' : 'Uitloggen'}
        </Button>
      </Card>

      <p className="mt-6 px-1 text-[13px] text-muted">
        Gedeeld huishouden “{HOUSEHOLD_ID}”. Wijzigingen zijn direct zichtbaar voor jullie allebei.
      </p>
    </div>
  );
}
