import { useMemo, useState } from 'react';
import { ExpenseSheet } from '../components/ExpenseSheet';
import { IconPlus } from '../components/Icons';
import { MonthPicker } from '../components/MonthPicker';
import { useQuickAdd } from '../components/QuickAdd';
import { Avatar, Button, Card, Dot, EmptyState, PageHeader, PageSkeleton } from '../components/ui';
import { PEOPLE, PERSONS } from '../config';
import { useHousehold } from '../hooks/useHousehold';
import { currentYearMonth, expensesByPerson, expensesForMonth, groupExpensesByDay, sum } from '../lib/calc';
import { CATEGORY_META, EXPENSE_CATEGORIES } from '../lib/categories';
import { formatDayHeading, formatEuro, formatMonthName } from '../lib/format';
import type { Expense } from '../lib/types';

export default function ExpensesPage() {
  const h = useHousehold();
  const { openQuickAdd } = useQuickAdd();
  const [ym, setYm] = useState(currentYearMonth);
  const [editing, setEditing] = useState<Expense | null>(null);

  const monthExpenses = useMemo(() => expensesForMonth(h.expenses, ym), [h.expenses, ym]);
  const days = useMemo(() => groupExpensesByDay(monthExpenses), [monthExpenses]);
  const total = sum(monthExpenses.map((e) => e.amount));
  const perPerson = expensesByPerson(monthExpenses);
  const perCategory = EXPENSE_CATEGORIES.map((c) => ({
    key: c,
    amount: sum(monthExpenses.filter((e) => e.category === c).map((e) => e.amount)),
  })).filter((c) => c.amount > 0);

  if (h.loading) return <PageSkeleton />;

  return (
    <div>
      <PageHeader
        title="Uitgaven"
        action={
          <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
            <MonthPicker value={ym} onChange={setYm} />
            <Button onClick={openQuickAdd} className="hidden md:inline-flex">
              <IconPlus /> Toevoegen
            </Button>
          </div>
        }
      />

      <Card>
        <p className="text-sm font-semibold text-muted">Uitgegeven in {formatMonthName(ym.year, ym.month)}</p>
        <p className="tabular mt-2 font-display text-4xl font-bold">{formatEuro(total)}</p>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          {PERSONS.map((p) => (
            <span key={p} className="flex items-center gap-2 text-sm">
              <Avatar person={p} size="sm" />
              {PEOPLE[p].name}
              <span className="tabular font-semibold">{formatEuro(perPerson[p])}</span>
            </span>
          ))}
        </div>
        {perCategory.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
            {perCategory.map((c) => (
              <li key={c.key} className="flex items-center gap-2 rounded-full bg-bg px-3 py-1.5 text-[13px]">
                <Dot color={CATEGORY_META[c.key].color} />
                {CATEGORY_META[c.key].label}
                <span className="tabular font-semibold">{formatEuro(c.amount)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="mt-6 space-y-5">
        {days.length === 0 ? (
          <EmptyState
            title="Nog geen uitgaven deze maand"
            text="Houd boodschappen, uit eten en andere losse uitgaven bij met de + knop."
            action={
              <Button onClick={openQuickAdd}>
                <IconPlus /> Uitgave toevoegen
              </Button>
            }
          />
        ) : (
          days.map((day) => (
            <section key={day.date}>
              <div className="mb-2 flex items-baseline justify-between px-1">
                <h2 className="text-sm font-semibold">{formatDayHeading(day.date)}</h2>
                <span className="tabular text-sm text-muted">{formatEuro(day.total)}</span>
              </div>
              <Card className="p-0 md:p-0">
                <ul className="divide-y divide-line">
                  {day.items.map((e) => (
                    <li key={e.id}>
                      <button
                        type="button"
                        onClick={() => setEditing(e)}
                        className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left transition-colors first:rounded-t-[24px] hover:bg-bg md:px-5"
                      >
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl"
                          style={{ background: `${CATEGORY_META[e.category].color}33` }}
                        >
                          <Dot color={CATEGORY_META[e.category].color} className="h-3 w-3" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium">{e.description}</p>
                          <p className="text-[13px] text-muted">{CATEGORY_META[e.category].label}</p>
                        </div>
                        <Avatar person={e.by} size="sm" />
                        <span className="tabular w-20 text-right font-semibold">{formatEuro(e.amount)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </Card>
            </section>
          ))
        )}
      </div>

      <ExpenseSheet open={!!editing} expense={editing} me={h.me} onClose={() => setEditing(null)} />
    </div>
  );
}
