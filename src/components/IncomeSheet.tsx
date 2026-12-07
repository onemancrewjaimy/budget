import { useEffect, useState, type FormEvent } from 'react';
import { PEOPLE, PERSONS } from '../config';
import { currentYearMonth, monthPrefix, netAmount, vatAmount } from '../lib/calc';
import { deleteIncomeSource, saveIncomeSource } from '../lib/db';
import { errorMessage } from '../lib/errors';
import { formatEuro, parseAmount, toInputAmount, todayISO } from '../lib/format';
import type { IncomeFrequency, IncomeKind, IncomeSource, IncomeStatus, Person, WithoutId } from '../lib/types';
import { IconTrash } from './Icons';
import { ConfirmSheet, Sheet } from './Sheet';
import { AmountInput, Avatar, Button, ChipGroup, ErrorBanner, Field, Segmented, TextInput, Toggle } from './ui';

const FREQUENCIES: { value: IncomeFrequency; label: string }[] = [
  { value: 'week', label: 'Per week' },
  { value: 'maand', label: 'Per maand' },
  { value: 'kwartaal', label: 'Per kwartaal' },
];

export function IncomeSheet({
  open,
  onClose,
  source,
  me,
  defaultKind = 'once',
}: {
  open: boolean;
  onClose: () => void;
  source: IncomeSource | null;
  me: Person;
  defaultKind?: IncomeKind;
}) {
  const [kind, setKind] = useState<IncomeKind>(defaultKind);
  const [person, setPerson] = useState<Person>(me);
  const [amount, setAmount] = useState('');
  const [name, setName] = useState('');
  const [vat, setVat] = useState(false);
  const [frequency, setFrequency] = useState<IncomeFrequency>('maand');
  const [day, setDay] = useState('25');
  const [startMonth, setStartMonth] = useState('');
  const [active, setActive] = useState(true);
  const [date, setDate] = useState(todayISO());
  const [status, setStatus] = useState<IncomeStatus>('open');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    setKind(source?.kind ?? defaultKind);
    setPerson(source?.person ?? me);
    setAmount(toInputAmount(source?.amount));
    setName(source?.name ?? '');
    setVat(source ? source.vat === true : defaultKind === 'once');
    setFrequency(source?.frequency ?? 'maand');
    setDay(String(source?.dayOfMonth ?? 25));
    setStartMonth(source ? (source.startMonth ?? '') : monthPrefix(currentYearMonth()));
    setActive(source?.active !== false);
    setDate(source?.date ?? todayISO());
    setStatus(source?.status ?? 'open');
    setError(null);
    setBusy(false);
  }, [open, source, me, defaultKind]);

  const parsed = parseAmount(amount) ?? 0;
  const vatNote = vat
    ? parsed > 0
      ? `${formatEuro(vatAmount({ amount: parsed, vat }))} naar het btw-potje · ${formatEuro(netAmount({ amount: parsed, vat }))} telt mee`
      : 'Alleen het bedrag zonder btw telt mee als inkomen'
    : 'Het hele bedrag telt mee als inkomen';

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const value = parseAmount(amount);
    if (value === null || value <= 0) return setError('Vul een bedrag groter dan € 0 in.');
    let data: WithoutId<IncomeSource>;
    const base = {
      person,
      amount: value,
      vat,
      kind,
      ...(source?.createdAt ? { createdAt: source.createdAt } : {}),
    };
    if (kind === 'recurring') {
      const d = Number(day);
      if (frequency !== 'week' && !(Number.isInteger(d) && d >= 1 && d <= 31)) return setError('Kies een dag tussen 1 en 31.');
      if (startMonth && !/^\d{4}-\d{2}$/.test(startMonth)) return setError('Kies een geldige startmaand.');
      data = {
        ...base,
        name: name.trim() || 'Inkomen',
        frequency,
        dayOfMonth: frequency === 'week' ? 1 : d,
        ...(startMonth ? { startMonth } : {}),
        active,
      };
    } else {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return setError('Kies een geldige datum.');
      data = { ...base, name: name.trim() || 'Factuur', date, status };
    }
    setBusy(true);
    setError(null);
    try {
      await saveIncomeSource(source?.id ?? null, data);
      onClose();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  const recurring = kind === 'recurring';

  return (
    <>
      <Sheet open={open && !confirmOpen} onClose={onClose} title={source ? 'Inkomst bewerken' : 'Nieuwe inkomst'}>
        <form onSubmit={submit} className="space-y-5" noValidate>
          <Segmented
            ariaLabel="Soort inkomst"
            value={kind}
            onChange={setKind}
            options={[
              { value: 'recurring', label: 'Terugkerend' },
              { value: 'once', label: 'Eenmalig' },
            ]}
          />
          <Field label="Voor wie">
            <Segmented
              ariaLabel="Voor wie"
              value={person}
              onChange={setPerson}
              options={PERSONS.map((p) => ({
                value: p,
                label: (
                  <>
                    <Avatar person={p} size="sm" /> {PEOPLE[p].name}
                  </>
                ),
              }))}
            />
          </Field>
          <Field label={vat ? 'Bedrag (inclusief btw)' : 'Bedrag'}>
            <AmountInput large value={amount} onChange={setAmount} autoFocus={!source} aria-label="Bedrag" />
          </Field>
          <Field label={recurring ? 'Omschrijving' : 'Klant / project'}>
            <TextInput
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={recurring ? 'Bijv. salaris of vaste klant' : 'Bijv. bedrijfsvideo'}
              enterKeyHint="done"
            />
          </Field>

          {recurring ? (
            <>
              <Field label="Hoe vaak">
                <ChipGroup ariaLabel="Hoe vaak" value={frequency} onChange={setFrequency} options={FREQUENCIES} />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                {frequency !== 'week' && (
                  <Field label="Op dag">
                    <TextInput
                      type="text"
                      inputMode="numeric"
                      value={day}
                      onChange={(e) => setDay(e.target.value.replace(/\D/g, '').slice(0, 2))}
                      aria-label="Dag van de maand"
                    />
                  </Field>
                )}
                <Field label="Vanaf">
                  <TextInput type="month" value={startMonth} onChange={(e) => setStartMonth(e.target.value)} />
                </Field>
              </div>
              {source && <Toggle checked={active} onChange={setActive} label="Actief" />}
            </>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={status === 'betaald' ? 'Ontvangen op' : 'Verwacht op'}>
                <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} max="2100-12-31" />
              </Field>
              <Field label="Status">
                <Segmented
                  ariaLabel="Status"
                  value={status}
                  onChange={setStatus}
                  options={[
                    { value: 'open', label: 'Open' },
                    { value: 'betaald', label: 'Betaald' },
                  ]}
                />
              </Field>
            </div>
          )}

          <div className="glass rounded-2xl px-4 py-1">
            <Toggle checked={vat} onChange={setVat} label="21% btw apart zetten" />
            <p className="-mt-1 pb-3 text-[13px] text-muted">{vatNote}</p>
          </div>

          {error && <ErrorBanner message={error} />}
          <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:items-center">
            {source && (
              <Button variant="ghost" onClick={() => setConfirmOpen(true)} disabled={busy} className="text-danger sm:mr-auto">
                <IconTrash /> Verwijderen
              </Button>
            )}
            <Button type="submit" disabled={busy} className="sm:ml-auto" block={!source}>
              {busy ? 'Opslaan…' : source ? 'Opslaan' : 'Toevoegen'}
            </Button>
          </div>
        </form>
      </Sheet>
      <ConfirmSheet
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Inkomst verwijderen?"
        message={`Weet je zeker dat je “${source?.name ?? ''}” wilt verwijderen?`}
        onConfirm={async () => {
          if (source) await deleteIncomeSource(source.id);
          onClose();
        }}
      />
    </>
  );
}
