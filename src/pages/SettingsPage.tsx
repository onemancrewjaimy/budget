import { useEffect, useState, type FormEvent } from 'react';
import { IconCheck, IconLogOut } from '../components/Icons';
import { AmountInput, Avatar, Button, Card, CardTitle, ErrorBanner, Field, PageHeader, PageSkeleton } from '../components/ui';
import { HOUSEHOLD_ID, PEOPLE, PERSONS } from '../config';
import { useAuth } from '../hooks/useAuth';
import { useHousehold } from '../hooks/useHousehold';
import { totalIncome } from '../lib/calc';
import { updateIncome } from '../lib/db';
import { errorMessage } from '../lib/errors';
import { formatEuro, parseAmount, toInputAmount } from '../lib/format';
import type { Person } from '../lib/types';

export default function SettingsPage() {
  const { user, signOut } = useAuth();
  const h = useHousehold();
  const [values, setValues] = useState<Record<Person, string>>({ jaimy: '', manouk: '' });
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const jaimyIncome = h.household?.income.jaimy;
  const manoukIncome = h.household?.income.manouk;
  useEffect(() => {
    setValues({ jaimy: toInputAmount(jaimyIncome), manouk: toInputAmount(manoukIncome) });
  }, [jaimyIncome, manoukIncome]);

  if (h.loading) return <PageSkeleton />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const jaimy = values.jaimy.trim() ? parseAmount(values.jaimy) : 0;
    const manouk = values.manouk.trim() ? parseAmount(values.manouk) : 0;
    if (jaimy === null || jaimy < 0 || manouk === null || manouk < 0) {
      setError('Vul geldige bedragen in, bijvoorbeeld 2.450 of 2450,50.');
      return;
    }
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      await updateIncome({ jaimy, manouk });
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    setSigningOut(true);
    try {
      await signOut();
    } catch (err) {
      setError(errorMessage(err));
      setSigningOut(false);
    }
  };

  const previewTotal = totalIncome({
    jaimy: parseAmount(values.jaimy) ?? 0,
    manouk: parseAmount(values.manouk) ?? 0,
  });

  return (
    <div className="max-w-2xl">
      <PageHeader title="Instellingen" />

      <Card>
        <CardTitle>Netto inkomen per maand</CardTitle>
        <form onSubmit={submit} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {PERSONS.map((p) => (
              <Field key={p} label={PEOPLE[p].name}>
                <AmountInput value={values[p]} onChange={(v) => setValues((s) => ({ ...s, [p]: v }))} />
              </Field>
            ))}
          </div>
          <p className="text-sm text-muted">
            Samen: <span className="tabular font-semibold text-ink">{formatEuro(previewTotal)}</span> per maand
          </p>
          {error && <ErrorBanner message={error} />}
          <div className="flex items-center gap-3">
            <Button type="submit" disabled={busy}>
              {busy ? 'Opslaan…' : 'Opslaan'}
            </Button>
            {saved && (
              <span role="status" className="flex items-center gap-1.5 text-sm font-medium text-primary">
                <IconCheck className="h-4 w-4" /> Opgeslagen
              </span>
            )}
          </div>
        </form>
      </Card>

      <Card className="mt-4">
        <CardTitle>Account</CardTitle>
        <div className="flex items-center gap-3">
          <Avatar person={h.me} />
          <div className="min-w-0">
            <p className="font-semibold">{PEOPLE[h.me].name}</p>
            <p className="truncate text-sm text-muted">{user?.email}</p>
          </div>
        </div>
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
