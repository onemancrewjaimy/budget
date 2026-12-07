import { useMemo, useState } from 'react';
import { GoalSheet } from '../components/GoalSheet';
import { IconArrowDown, IconArrowUp, IconPencil, IconPlus } from '../components/Icons';
import { MoneySheet } from '../components/MoneySheet';
import {
  Avatar,
  Button,
  Card,
  EmptyState,
  IconButton,
  PageHeader,
  PageSkeleton,
  ProgressRing,
} from '../components/ui';
import { PEOPLE, PERSONS } from '../config';
import { useHousehold } from '../hooks/useHousehold';
import { goalColor } from '../lib/categories';
import {
  currentYearMonth,
  depositsByPerson,
  depositsForGoal,
  goalEta,
  goalProgress,
  incomeForMonth,
  monthlySavingsTotal,
  sortGoals,
  splitMonthlySavings,
  totalSaved,
} from '../lib/calc';
import { formatDayHeading, formatEuro, formatMonthYear, formatPercent } from '../lib/format';
import type { SavingsGoal } from '../lib/types';

function etaText(goal: SavingsGoal): string {
  const eta = goalEta(goal);
  if (eta.status === 'reached') return 'Doel bereikt!';
  if (eta.status === 'never') return 'Stel een bedrag per maand in';
  return `Doel bereikt in ${formatMonthYear(eta.date.getFullYear(), eta.date.getMonth()).toLowerCase()}`;
}

export default function SavingsPage() {
  const h = useHousehold();
  const [goalSheet, setGoalSheet] = useState<{ open: boolean; goal: SavingsGoal | null }>({ open: false, goal: null });
  const [money, setMoney] = useState<{ goal: SavingsGoal | null; direction: 'in' | 'out' }>({ goal: null, direction: 'in' });

  const goals = useMemo(() => sortGoals(h.goals), [h.goals]);
  const income = useMemo(() => incomeForMonth(h.incomes, currentYearMonth()).byPerson, [h.incomes]);
  const split = splitMonthlySavings(h.goals, income);
  const thisMonth = depositsByPerson(h.deposits, currentYearMonth());

  if (h.loading) return <PageSkeleton />;

  const openNew = () => setGoalSheet({ open: true, goal: null });

  return (
    <div>
      <PageHeader
        title="Spaardoelen"
        subtitle="Samen sparen voor de leuke (en verstandige) dingen."
        action={
          <Button onClick={openNew}>
            <IconPlus /> Nieuw doel
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <p className="text-sm font-semibold text-muted">Totaal gespaard</p>
          <p className="tabular mt-2 font-display text-4xl font-bold">{formatEuro(totalSaved(h.goals))}</p>
          <p className="mt-1 text-sm text-muted">
            verdeeld over {goals.length === 1 ? '1 spaardoel' : `${goals.length} spaardoelen`}
          </p>
        </Card>
        <Card>
          <p className="text-sm font-semibold text-muted">Maandelijkse inleg</p>
          <p className="tabular mt-2 font-display text-4xl font-bold">{formatEuro(monthlySavingsTotal(h.goals))}</p>
          <ul className="mt-4 space-y-2.5">
            {PERSONS.map((p) => (
              <li key={p} className="flex items-center gap-3 text-sm">
                <Avatar person={p} size="sm" />
                <span className="flex-1">{PEOPLE[p].name}</span>
                <span className="tabular text-muted">deze maand {formatEuro(thisMonth[p])}</span>
                <span className="tabular w-20 text-right font-semibold">{formatEuro(split[p])}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[13px] text-muted">Verdeling naar verhouding van jullie inkomen.</p>
        </Card>
      </div>

      <div className="mt-6">
        {goals.length === 0 ? (
          <EmptyState
            title="Nog geen spaardoelen"
            text="Een vakantie, een buffer of een nieuwe bank? Maak een doel en zie het potje groeien."
            action={
              <Button onClick={openNew}>
                <IconPlus /> Eerste spaardoel
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {goals.map((g) => {
              const progress = goalProgress(g);
              const history = depositsForGoal(h.deposits, g.id);
              return (
                <Card key={g.id}>
                  <div className="flex items-start gap-4">
                    <ProgressRing value={progress} size={92} stroke={10} color={goalColor(g.color)}>
                      <span className="font-display text-lg font-bold">{formatPercent(progress * 100)}</span>
                    </ProgressRing>
                    <div className="min-w-0 flex-1 pt-1">
                      <div className="flex items-start gap-2">
                        <h2 className="min-w-0 flex-1 truncate font-display text-xl font-bold">{g.name}</h2>
                        <IconButton label={`${g.name} bewerken`} onClick={() => setGoalSheet({ open: true, goal: g })} className="-mr-2 -mt-2">
                          <IconPencil />
                        </IconButton>
                      </div>
                      <p className="tabular text-[15px]">
                        <span className="font-semibold">{formatEuro(g.savedAmount)}</span>
                        <span className="text-muted"> / {formatEuro(g.goalAmount)}</span>
                      </p>
                      <p className="mt-1 text-[13px] text-muted">
                        {formatEuro(g.monthlyAmount)} per maand · {etaText(g)}
                      </p>
                    </div>
                  </div>

                  {history.length > 0 && (
                    <ul className="mt-4 space-y-1.5 border-t border-line pt-3 text-[13px]">
                      {history.map((d) => (
                        <li key={d.id} className="flex items-center gap-2">
                          <Avatar person={d.by} size="sm" />
                          <span className="flex-1 text-muted">{formatDayHeading(d.date)}</span>
                          <span className={`tabular font-semibold ${d.amount < 0 ? 'text-danger' : 'text-primary'}`}>
                            {d.amount > 0 ? '+' : '−'}
                            {formatEuro(Math.abs(d.amount))}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-4 flex gap-2">
                    <Button className="flex-1" onClick={() => setMoney({ goal: g, direction: 'in' })}>
                      <IconArrowDown className="h-4 w-4" /> Geld inleggen
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => setMoney({ goal: g, direction: 'out' })}
                      disabled={g.savedAmount <= 0}
                    >
                      <IconArrowUp className="h-4 w-4" /> Opnemen
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <GoalSheet
        open={goalSheet.open}
        goal={goalSheet.goal}
        onClose={() => setGoalSheet((s) => ({ ...s, open: false }))}
      />
      <MoneySheet
        goal={money.goal}
        direction={money.direction}
        me={h.me}
        onClose={() => setMoney((m) => ({ ...m, goal: null }))}
      />
    </div>
  );
}
