import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconChevronRight } from '../components/Icons';
import { MonthPicker } from '../components/MonthPicker';
import { Card, CardTitle, Dot, PageHeader, PageSkeleton, ProgressBar, ProgressRing } from '../components/ui';
import { useHousehold } from '../hooks/useHousehold';
import {
  categoryBreakdown,
  currentYearMonth,
  expensesForMonth,
  goalProgress,
  incomeForMonth,
  monthSummary,
  percentOf,
  sortGoals,
  upcomingFixedCosts,
} from '../lib/calc';
import { CATEGORY_META, goalColor, PAYER_LABEL } from '../lib/categories';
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
  const incomeMonth = useMemo(() => incomeForMonth(h.incomes, ym), [h.incomes, ym]);
  const income = incomeMonth.byPerson;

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
  const bar = [
    { key: 'fixed', label: 'Vaste lasten', value: summary.fixed, color: '#F2611D' },
    { key: 'savings', label: 'Sparen', value: summary.savings, color: '#F4D9BF' },
    { key: 'spent', label: 'Uitgaven', value: summary.spent, color: '#8E8A84' },
    { key: 'free', label: 'Over', value: Math.max(0, summary.remaining), color: 'rgba(255,255,255,0.1)' },
  ];

  return (
    <div>
      <PageHeader title="Overzicht" action={<MonthPicker value={ym} onChange={setYm} />} />

      {/* Hero: nog over */}
      <section className="glass rounded-[28px] p-6 md:p-8">
        <p className="text-[15px] text-muted">{negative ? `Tekort in ${monthName}` : `Nog over in ${monthName}`}</p>
        <p className={`tabular mt-1 font-display text-[48px] font-bold leading-none tracking-tight md:text-[60px] ${negative ? 'text-danger' : ''}`}>
          {formatEuro(summary.remaining)}
        </p>
        <div className="mt-6 flex h-2.5 gap-1" role="img" aria-label="Verdeling van het inkomen over vaste lasten, sparen, uitgaven en wat over is">
          {bar.map((b) => (
            <div key={b.key} className="h-full rounded-full transition-[flex-grow] duration-500" style={{ flexGrow: b.value, flexBasis: 0, background: b.color }} />
          ))}
        </div>
        <dl className="mt-5 grid grid-cols-3 gap-3 text-sm">
          {bar
            .filter((b) => b.key !== 'free')
            .map((b) => (
              <div key={b.key}>
                <dt className="flex items-center gap-1.5 text-[13px] text-muted">
                  <Dot color={b.color} className="h-2 w-2" />
                  {b.label}
                </dt>
                <dd className="tabular mt-0.5 font-display text-lg font-bold">{formatEuro(b.value)}</dd>
              </div>
            ))}
        </dl>
      </section>

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <Link to="/inkomen" className="glass block rounded-[26px] p-5 transition-colors hover:bg-white/[0.08] md:p-6">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-muted">Inkomen {monthName}</h2>
            {incomeMonth.openInvoices > 0 ? (
              <span className="rounded-full bg-primary px-2.5 py-1 text-[12px] font-semibold text-on-primary">
                {incomeMonth.openInvoices === 1 ? '1 factuur open' : `${incomeMonth.openInvoices} facturen open`}
              </span>
            ) : (
              <IconChevronRight className="h-4 w-4 text-muted" />
            )}
          </div>
          <p className="tabular font-display text-3xl font-bold">{formatEuro(summary.income)}</p>
          <div className="mt-4 grid grid-cols-2 gap-2 text-[13px]">
            <div className="rounded-2xl bg-white/[0.05] px-3 py-2.5">
              <span className="text-muted">Terugkerend</span>
              <p className="tabular mt-0.5 font-display text-base font-bold">{formatEuro(incomeMonth.recurring)}</p>
            </div>
            <div className="rounded-2xl bg-white/[0.05] px-3 py-2.5">
              <span className="text-muted">Klanten</span>
              <p className="tabular mt-0.5 font-display text-base font-bold">{formatEuro(incomeMonth.once)}</p>
            </div>
          </div>
          {summary.income === 0 && <p className="mt-3 text-sm font-medium text-primary">Voeg jullie inkomsten toe</p>}
        </Link>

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
            color="#8E8A84"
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
                  <ProgressRing value={goalProgress(g)} size={56} stroke={7} color={goalColor(g.color)}>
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
