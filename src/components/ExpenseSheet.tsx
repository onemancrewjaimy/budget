import { useEffect, useState, type FormEvent } from 'react';
import { PEOPLE } from '../config';
import { CATEGORY_META, EXPENSE_CATEGORIES } from '../lib/categories';
import { deleteExpense, saveExpense } from '../lib/db';
import { errorMessage } from '../lib/errors';
import { parseAmount, toInputAmount, todayISO } from '../lib/format';
import type { Expense, ExpenseCategory, Person } from '../lib/types';
import { IconTrash } from './Icons';
import { ConfirmSheet, Sheet } from './Sheet';
import { AmountInput, Avatar, Button, ChipGroup, ErrorBanner, Field, Segmented, TextInput } from './ui';

export function ExpenseSheet({
  open,
  onClose,
  expense,
  me,
}: {
  open: boolean;
  onClose: () => void;
  expense: Expense | null;
  me: Person;
}) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('boodschappen');
  const [by, setBy] = useState<Person>(me);
  const [date, setDate] = useState(todayISO());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    setAmount(toInputAmount(expense?.amount));
    setDescription(expense?.description ?? '');
    setCategory(expense?.category ?? 'boodschappen');
    setBy(expense?.by ?? me);
    setDate(expense?.date ?? todayISO());
    setError(null);
    setBusy(false);
  }, [open, expense, me]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const value = parseAmount(amount);
    if (value === null || value <= 0) return setError('Vul een bedrag groter dan € 0 in.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return setError('Kies een geldige datum.');
    setBusy(true);
    setError(null);
    try {
      await saveExpense(expense?.id ?? null, {
        amount: value,
        description: description.trim() || CATEGORY_META[category].label,
        category,
        by,
        date,
        ...(expense?.createdAt ? { createdAt: expense.createdAt } : {}),
      });
      onClose();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <>
      <Sheet open={open && !confirmOpen} onClose={onClose} title={expense ? 'Uitgave bewerken' : 'Uitgave toevoegen'}>
        <form onSubmit={submit} className="space-y-5" noValidate>
          <Field label="Bedrag">
            <AmountInput large value={amount} onChange={setAmount} autoFocus={!expense} aria-label="Bedrag" />
          </Field>
          <Field label="Categorie">
            <ChipGroup
              ariaLabel="Categorie"
              value={category}
              onChange={setCategory}
              options={EXPENSE_CATEGORIES.map((c) => ({ value: c, label: CATEGORY_META[c].label, color: CATEGORY_META[c].color }))}
            />
          </Field>
          <Field label="Omschrijving (optioneel)">
            <TextInput
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Bijv. Albert Heijn"
              enterKeyHint="done"
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Wie betaalde">
              <Segmented
                ariaLabel="Wie betaalde"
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
            <Field label="Datum">
              <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} max="2100-12-31" />
            </Field>
          </div>
          {error && <ErrorBanner message={error} />}
          <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:items-center">
            {expense && (
              <Button variant="ghost" onClick={() => setConfirmOpen(true)} disabled={busy} className="text-[#B4482F] sm:mr-auto">
                <IconTrash /> Verwijderen
              </Button>
            )}
            <Button type="submit" disabled={busy} className="sm:ml-auto" block={!expense}>
              {busy ? 'Opslaan…' : expense ? 'Opslaan' : 'Toevoegen'}
            </Button>
          </div>
        </form>
      </Sheet>
      <ConfirmSheet
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Uitgave verwijderen?"
        message={`Weet je zeker dat je “${expense?.description ?? ''}” wilt verwijderen?`}
        onConfirm={async () => {
          if (expense) await deleteExpense(expense.id);
          onClose();
        }}
      />
    </>
  );
}
