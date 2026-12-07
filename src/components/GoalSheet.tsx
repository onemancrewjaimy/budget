import { useEffect, useState, type FormEvent } from 'react';
import { GOAL_COLORS, goalColor } from '../lib/categories';
import { deleteGoal, saveGoal } from '../lib/db';
import { errorMessage } from '../lib/errors';
import { parseAmount, toInputAmount } from '../lib/format';
import type { SavingsGoal } from '../lib/types';
import { IconCheck, IconTrash } from './Icons';
import { ConfirmSheet, Sheet } from './Sheet';
import { AmountInput, Button, ErrorBanner, Field, TextInput } from './ui';

export function GoalSheet({ open, onClose, goal }: { open: boolean; onClose: () => void; goal: SavingsGoal | null }) {
  const [name, setName] = useState('');
  const [goalAmount, setGoalAmount] = useState('');
  const [savedAmount, setSavedAmount] = useState('');
  const [monthly, setMonthly] = useState('');
  const [color, setColor] = useState(GOAL_COLORS[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(goal?.name ?? '');
    setGoalAmount(toInputAmount(goal?.goalAmount));
    setSavedAmount(toInputAmount(goal?.savedAmount));
    setMonthly(toInputAmount(goal?.monthlyAmount));
    setColor(goalColor(goal?.color));
    setError(null);
    setBusy(false);
  }, [open, goal]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const target = parseAmount(goalAmount);
    const saved = savedAmount.trim() ? parseAmount(savedAmount) : 0;
    const perMonth = monthly.trim() ? parseAmount(monthly) : 0;
    if (!name.trim()) return setError('Geef je spaardoel een naam.');
    if (target === null || target <= 0) return setError('Vul een geldig doelbedrag in.');
    if (saved === null || saved < 0) return setError('Vul een geldig gespaard bedrag in.');
    if (perMonth === null || perMonth < 0) return setError('Vul een geldig bedrag per maand in.');
    setBusy(true);
    setError(null);
    try {
      await saveGoal(goal?.id ?? null, {
        name: name.trim(),
        goalAmount: target,
        savedAmount: saved,
        monthlyAmount: perMonth,
        color,
      });
      onClose();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <>
      <Sheet open={open && !confirmOpen} onClose={onClose} title={goal ? 'Spaardoel bewerken' : 'Nieuw spaardoel'}>
        <form onSubmit={submit} className="space-y-5" noValidate>
          <Field label="Naam">
            <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Bijv. vakantie, buffer" autoFocus={!goal} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Doelbedrag">
              <AmountInput value={goalAmount} onChange={setGoalAmount} />
            </Field>
            <Field label="Per maand">
              <AmountInput value={monthly} onChange={setMonthly} />
            </Field>
          </div>
          <Field
            label="Al gespaard"
            hint={goal ? 'Gebruik liever “Geld inleggen” of “Opnemen” zodat het in de geschiedenis komt.' : undefined}
          >
            <AmountInput value={savedAmount} onChange={setSavedAmount} />
          </Field>
          <div>
            <span className="mb-1.5 block text-sm font-medium">Kleur</span>
            <div role="radiogroup" aria-label="Kleur" className="flex flex-wrap gap-2">
              {GOAL_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={color === c}
                  aria-label={`Kleur ${c}`}
                  onClick={() => setColor(c)}
                  className="flex h-11 w-11 items-center justify-center rounded-full border-2 transition"
                  style={{ background: c, borderColor: color === c ? '#F4F2EF' : 'transparent' }}
                >
                  {color === c && <IconCheck className="h-5 w-5 text-[#141517]" />}
                </button>
              ))}
            </div>
          </div>
          {error && <ErrorBanner message={error} />}
          <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:items-center">
            {goal && (
              <Button variant="ghost" onClick={() => setConfirmOpen(true)} disabled={busy} className="text-danger sm:mr-auto">
                <IconTrash /> Verwijderen
              </Button>
            )}
            <Button type="submit" disabled={busy} className="sm:ml-auto">
              {busy ? 'Opslaan…' : 'Opslaan'}
            </Button>
          </div>
        </form>
      </Sheet>
      <ConfirmSheet
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Spaardoel verwijderen?"
        message={`“${goal?.name ?? ''}” en alle bijbehorende stortingen worden verwijderd. Dit kan niet ongedaan worden gemaakt.`}
        onConfirm={async () => {
          if (goal) await deleteGoal(goal.id);
          onClose();
        }}
      />
    </>
  );
}
