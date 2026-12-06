import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconChevronRight } from '../components/Icons';
import { MonthPicker } from '../components/MonthPicker';
import { Avatar, Card, CardTitle, Dot, PageHeader, PageSkeleton, ProgressBar, ProgressRing } from '../components/ui';
import { PEOPLE, PERSONS } from '../config';
import { useHousehold } from '../hooks/useHousehold';
import {
  categoryBreakdown,
  currentYearMonth,
  expensesForMonth,
  goalProgress,
  monthSummary,
  percentOf,
  sortGoals,
  upcomingFixedCosts,
} from '../lib/calc';
import { CATEGORY_META, PAYER_LABEL } from '../lib/categories';
import { formatEuro, formatMonthName, formatPercent, formatRelativeShort, formatShortMonth } from '../lib/format';

function MoreLink({ to, children }: { to: string; children: string }) {
  return (
    <Link to={to} className="-my-2 inline-flex min-h-11 items-center gap-0.5 text-sm font-medium text-primary hover:underline">
      {children} <IconChevronRight className="h-4 w-4" />
    </Link>
  );
}

export default function OverviewPage() {
  const h = useHousehold();
  const [ym, setYm] = useState(currentYearMonth);
  const income = h.household?.income ?? { jaimy: 0, manouk: 0 };

  const monthExpenses = useMemo(() => expensesForMonth(h.expenses, ym), [h.expenses, ym]);
  const summary = useMemo(
    () => monthSummary({ income, fixedCosts: h.fixedCosts, goals: h.goals, expenses: h.expenses, ym }),
    [income, h.fixedCosts, h.goals, h.expenses, ym],
  );
  const slices = useMemo(() => categoryBreakdown(h.fixedCosts, monthExpenses), [h.fixedCosts, monthExpenses]);
  const upcoming = useMemo(() => upcomingFixedCosts(h.fixedCosts, new Date(), 4), [h.fixedCosts]);
  const goals = useMemo(() => sortGoals(h.goals).slice(0, 3), [h.goals]);

  if (h.loading) return <PageSkeleton />;

  const monthName = formatMonthName(ym.year, ym.month);
  const negative = summary.remaining < 0;
  const breakdownTotal = slices.reduce((a, s) => a + s.amount, 0);

  return (
    <div>
      <PageHeader title="Overzicht" action={<MonthPicker value={ym} onChange={setYm} />} />

      {/* Hero: nog over */}
      <section className="rounded-[28px] bg-primary p-6 text-white md:p-8">
        <p className="text-[15px] text-white/75">{negative ? `Tekort in ${monthName}` : `Nog over in ${monthName}`}</p>
        <p className={`tabular mt-1 font-display text-[44px] font-bold leading-none md:text-[56px] ${negative ? 'text-tint' : ''}`}>
          {formatEuro(summary.remaining)}
        </p>
        <ProgressBar
          className="mt-6 h-3"
          value={summary.usedRatio}
          color="#E9A178"
          track="rgba(255,255,255,0.16)"
          label="Deel van het inkomen dat vastligt of uitgegeven is"
        />
        <p className="mt-2.5 text-sm text-white/75">
          {formatEuro(summary.committed)} van {formatEuro(summary.income)} vastgelegd of uitgegeven
        </p>
        <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-white/15 pt-5 text-sm">
          <div>
            <dt className="text-white/65">Vaste lasten</dt>
            <dd className="tabular mt-0.5 font-semibold">{formatEuro(summary.fixed)}</dd>
          </div>
          <div>
            <dt className="text-white/65">Sparen</dt>
            <dd className="tabular mt-0.5 font-semibold">{formatEuro(summary.savings)}</dd>
          </div>
          <div>
            <dt className="text-white/65">Uitgaven</dt>
            <dd className="tabular mt-0.5 font-semibold">{formatEuro(summary.spent)}</dd>
          </div>
        </dl>
      </section>

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <Card>
          <CardTitle>Inkomen</CardTitle>
          <p className="tabular font-display text-3xl font-bold">{formatEuro(summary.income)}</p>
          <ul className="mt-4 space-y-2.5">
            {PERSONS.map((p) => (
              <li key={p} className="flex items-center gap-3 text-sm">
                <Avatar person={p} size="sm" />
                <span className="flex-1">{PEOPLE[p].name}</span>
                <span className="tabular font-semibold">{formatEuro(income[p])}</span>
              </li>
            ))}
          </ul>
          {summary.income === 0 && (
            <Link to="/instellingen" className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-primary hover:underline">
              Vul jullie inkomen in
            </Link>
          )}
        </Card>

        <Card>
          <CardTitle action={<MoreLink to="/vaste-lasten">Bekijk</MoreLink>}>Vaste lasten</CardTitle>
          <p className="tabular font-display text-3xl font-bold">{formatEuro(summary.fixed)}</p>
          <p className="mt-1 text-sm text-muted">{formatPercent(percentOf(summary.fixed, summary.income))} van het inkomen</p>
          <ProgressBar className="mt-4" value={summary.income > 0 ? summary.fixed / summary.income : 0} label="Vaste lasten als deel van inkomen" />
        </Card>

        <Card>
          <CardTitle action={<MoreLink to="/uitgaven">Bekijk</MoreLink>}>Uitgaven {monthName}</CardTitle>
          <p className="tabular font-display text-3xl font-bold">{formatEuro(summary.spent)}</p>
          <p className="mt-1 text-sm text-muted">
            {monthExpenses.length === 1 ? '1 uitgave' : `${monthExpenses.length} uitgaven`} · sparen {formatEuro(summary.savings)}
          </p>
          <ProgressBar
            className="mt-4"
            value={summary.income > 0 ? summary.spent / summary.income : 0}
            color="#E9A178"
            label="Uitgaven als deel van inkomen"
          />
        </Card>
      </div>

      {/* Per categorie */}
      <Card className="mt-4">
        <CardTitle>Waar gaat het naartoe in {monthName}</CardTitle>
        {slices.length === 0 ? (
          <p className="text-sm text-muted">Nog geen vaste lasten of uitgaven voor deze maand.</p>
        ) : (
          <>
            <div className="flex h-4 w-full gap-[3px] overflow-hidden rounded-full" role="img" aria-label="Verdeling per categorie">
              {slices.map((s) => (
                <div
                  key={s.key}
                  className="h-full first:rounded-l-full last:rounded-r-full"
                  style={{ width: `${Math.max(s.share * 100, 1.5)}%`, background: s.color }}
                  title={`${s.label}: ${formatEuro(s.amount)}`}
                />
              ))}
            </div>
            <ul className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {slices.map((s) => (
                <li key={s.key} className="flex items-center gap-3 text-sm">
                  <Dot color={s.color} />
                  <span className="flex-1">{s.label}</span>
                  <span className="text-muted">{formatPercent(percentOf(s.amount, breakdownTotal))}</span>
                  <span className="tabular w-20 text-right font-semibold">{formatEuro(s.amount)}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {/* Binnenkort */}
        <Card>
          <CardTitle action={<MoreLink to="/vaste-lasten">Alles</MoreLink>}>Binnenkort</CardTitle>
          {upcoming.length === 0 ? (
            <p className="text-sm text-muted">Nog geen vaste lasten toegevoegd.</p>
          ) : (
            <ul className="divide-y divide-line">
              {upcoming.map(({ cost, date }) => (
                <li key={cost.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-bg leading-none">
                    <span className="font-display text-lg font-bold">{date.getDate()}</span>
                    <span className="mt-0.5 text-[11px] text-muted">{formatShortMonth(date)}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{cost.name}</p>
                    <p className="flex items-center gap-1.5 text-[13px] text-muted">
                      <Dot color={CATEGORY_META[cost.category].color} className="h-2 w-2" />
                      {formatRelativeShort(date)} · {PAYER_LABEL[cost.payer]}
                    </p>
                  </div>
                  <span className="tabular font-semibold">{formatEuro(cost.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Spaarpotjes */}
        <Card>
          <CardTitle action={<MoreLink to="/sparen">Alles</MoreLink>}>Spaarpotjes</CardTitle>
          {goals.length === 0 ? (
            <p className="text-sm text-muted">
              Nog geen spaardoelen.{' '}
              <Link to="/sparen" className="font-medium text-primary hover:underline">
                Maak er een aan
              </Link>
            </p>
          ) : (
            <ul className="space-y-4">
              {goals.map((g) => (
                <li key={g.id} className="flex items-center gap-4">
                  <ProgressRing value={goalProgress(g)} size={56} stroke={7} color={g.color}>
                    <span className="text-xs font-semibold">{formatPercent(goalProgress(g) * 100)}</span>
                  </ProgressRing>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{g.name}</p>
                    <p className="tabular text-sm text-muted">
                      {formatEuro(g.savedAmount)} van {formatEuro(g.goalAmount)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
