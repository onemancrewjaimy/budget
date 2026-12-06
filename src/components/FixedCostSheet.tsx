import { useEffect, useState, type FormEvent } from 'react';
import { CATEGORY_META, FIXED_CATEGORIES } from '../lib/categories';
import { deleteFixedCost, saveFixedCost } from '../lib/db';
import { errorMessage } from '../lib/errors';
import { parseAmount, toInputAmount } from '../lib/format';
import type { FixedCategory, FixedCost, Payer } from '../lib/types';
import { IconTrash } from './Icons';
import { ConfirmSheet, Sheet } from './Sheet';
import { AmountInput, Button, ChipGroup, ErrorBanner, Field, Segmented, TextInput, Toggle } from './ui';

export function FixedCostSheet({
  open,
  onClose,
  cost,
}: {
  open: boolean;
  onClose: () => void;
  /** Bestaand item = bewerken, null = toevoegen */
  cost: FixedCost | null;
}) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<FixedCategory>('wonen');
  const [day, setDay] = useState('1');
  const [payer, setPayer] = useState<Payer>('samen');
  const [active, setActive] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(cost?.name ?? '');
    setAmount(toInputAmount(cost?.amount));
    setCategory(cost?.category ?? 'wonen');
    setDay(String(cost?.dayOfMonth ?? 1));
    setPayer(cost?.payer ?? 'samen');
    setActive(cost?.active ?? true);
    setError(null);
    setBusy(false);
  }, [open, cost]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const value = parseAmount(amount);
    const dayNum = Number(day);
    if (!name.trim()) return setError('Geef deze vaste last een naam.');
    if (value === null || value <= 0) return setError('Vul een geldig bedrag in, bijvoorbeeld 49,95.');
    if (!Number.isInteger(dayNum) || dayNum < 1 || dayNum > 31) return setError('Kies een dag tussen 1 en 31.');
    setBusy(true);
    setError(null);
    try {
      await saveFixedCost(cost?.id ?? null, {
        name: name.trim(),
        amount: value,
        category,
        dayOfMonth: dayNum,
        payer,
        active,
      });
      onClose();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <>
      <Sheet open={open && !confirmOpen} onClose={onClose} title={cost ? 'Vaste last bewerken' : 'Vaste last toevoegen'}>
        <form onSubmit={submit} className="space-y-5" noValidate>
          <Field label="Naam">
            <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Bijv. huur, zorgverzekering" autoFocus={!cost} />
          </Field>
          <div className="grid grid-cols-[1fr_7rem] gap-3">
            <Field label="Bedrag per maand">
              <AmountInput value={amount} onChange={setAmount} />
            </Field>
            <Field label="Dag">
              <TextInput
                type="number"
                inputMode="numeric"
                min={1}
                max={31}
                value={day}
                onChange={(e) => setDay(e.target.value)}
              />
            </Field>
          </div>
          <Field label="Categorie">
            <ChipGroup
              ariaLabel="Categorie"
              value={category}
              onChange={setCategory}
              options={FIXED_CATEGORIES.map((c) => ({ value: c, label: CATEGORY_META[c].label, color: CATEGORY_META[c].color }))}
            />
          </Field>
          <Field label="Wie betaalt">
            <Segmented
              ariaLabel="Wie betaalt"
              value={payer}
              onChange={setPayer}
              options={[
                { value: 'samen', label: 'Samen' },
                { value: 'jaimy', label: 'Jaimy' },
                { value: 'manouk', label: 'Manouk' },
              ]}
            />
          </Field>
          <Toggle checked={active} onChange={setActive} label="Actief (telt mee in de berekeningen)" />
          {error && <ErrorBanner message={error} />}
          <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:items-center">
            {cost && (
              <Button variant="ghost" onClick={() => setConfirmOpen(true)} disabled={busy} className="text-[#B4482F] sm:mr-auto">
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
        title="Vaste last verwijderen?"
        message={`Weet je zeker dat je “${cost?.name ?? ''}” wilt verwijderen? Dit kan niet ongedaan worden gemaakt.`}
        onConfirm={async () => {
          if (cost) await deleteFixedCost(cost.id);
          onClose();
        }}
      />
    </>
  );
}
