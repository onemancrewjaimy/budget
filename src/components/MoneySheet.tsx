import { useEffect, useState, type FormEvent } from 'react';
import { PEOPLE } from '../config';
import { moveMoney } from '../lib/db';
import { errorMessage } from '../lib/errors';
import { formatEuro, parseAmount } from '../lib/format';
import type { Person, SavingsGoal } from '../lib/types';
import { Sheet } from './Sheet';
import { AmountInput, Avatar, Button, ErrorBanner, Field, Segmented } from './ui';

export function MoneySheet({
  goal,
  direction,
  me,
  onClose,
}: {
  goal: SavingsGoal | null;
  direction: 'in' | 'out';
  me: Person;
  onClose: () => void;
}) {
  const [amount, setAmount] = useState('');
  const [by, setBy] = useState<Person>(me);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!goal) return;
    setAmount(direction === 'in' && goal.monthlyAmount > 0 ? String(goal.monthlyAmount).replace('.', ',') : '');
    setBy(me);
    setError(null);
    setBusy(false);
  }, [goal, direction, me]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!goal) return;
    const value = parseAmount(amount);
    if (value === null || value <= 0) return setError('Vul een bedrag groter dan € 0 in.');
    setBusy(true);
    setError(null);
    try {
      await moveMoney(goal.id, value, by, direction);
      onClose();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <Sheet
      open={!!goal}
      onClose={onClose}
      title={direction === 'in' ? `Inleggen in ${goal?.name ?? ''}` : `Opnemen uit ${goal?.name ?? ''}`}
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        <Field
          label="Bedrag"
          hint={goal ? `Nu gespaard: ${formatEuro(goal.savedAmount)} van ${formatEuro(goal.goalAmount)}` : undefined}
        >
          <AmountInput large value={amount} onChange={setAmount} autoFocus />
        </Field>
        <Field label={direction === 'in' ? 'Wie legt in' : 'Wie neemt op'}>
          <Segmented
            ariaLabel="Wie"
            value={by}
            onChange={setBy}
            options={(['jaimy', 'manouk'] as Person[]).map((p) => ({
              value: p,
              label: (
                <>
                  <Avatar person={p} size="sm" /> {PEOPLE[p].name}
                </>
              ),
            }))}
          />
        </Field>
        {error && <ErrorBanner message={error} />}
        <Button type="submit" block disabled={busy}>
          {busy ? 'Bezig…' : direction === 'in' ? 'Geld inleggen' : 'Geld opnemen'}
        </Button>
      </form>
    </Sheet>
  );
}
