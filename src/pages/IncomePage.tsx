import { useMemo, useState, type ReactNode } from 'react';
import { IconInvoice, IconPlus, IconRepeat } from '../components/Icons';
import { IncomeSheet } from '../components/IncomeSheet';
import { MonthPicker } from '../components/MonthPicker';
import { Avatar, Button, Card, cx, EmptyState, PageHeader, PageSkeleton, ProgressBar, Segmented } from '../components/ui';
import { useHousehold } from '../hooks/useHousehold';
import {
  currentYearMonth,
  incomeForMonth,
  incomeFrequencyLabel,
  netAmount,
  onceInMonth,
  recurringAmountInMonth,
  recurringSources,
} from '../lib/calc';
import { setIncomeStatus } from '../lib/db';
import { formatEuro, formatMonthName, formatRelativeShort, parseISODate } from '../lib/format';
import type { IncomeKind, IncomeSource, Person } from '../lib/types';

type PersonFilter = 'samen' | Person;

function SectionTitle({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="mb-1 flex items-center gap-2 text-muted">
      {icon}
      <h2 className="text-[13px] font-semibold uppercase tracking-[0.06em]">{children}</h2>
    </div>
  );
}

export default function IncomePage() {
  const h = useHousehold();
  const [ym, setYm] = useState(currentYearMonth);
  const [filter, setFilter] = useState<PersonFilter>('samen');
  const [sheet, setSheet] = useState<{ open: boolean; source: IncomeSource | null; kind: IncomeKind }>({
    open: false,
    source: null,
    kind: 'once',
  });

  const sources = useMemo(
    () => (filter === 'samen' ? h.incomes : h.incomes.filter((s) => s.person === filter)),
    [h.incomes, filter],
  );
  const month = useMemo(() => incomeForMonth(sources, ym), [sources, ym]);
  const recurring = useMemo(() => recurringSources(sources), [sources]);
  const invoices = useMemo(
    () =>
      onceInMonth(sources, ym).sort(
        (a, b) => Number(a.status === 'betaald') - Number(b.status === 'betaald') || (a.date ?? '').localeCompare(b.date ?? ''),
      ),
    [sources, ym],
  );

  if (h.loading) return <PageSkeleton />;

  const monthName = formatMonthName(ym.year, ym.month);
  const openNew = (kind: IncomeKind) => setSheet({ open: true, source: null, kind });
  const openEdit = (source: IncomeSource) => setSheet({ open: true, source, kind: source.kind });

  return (
    <div>
      <PageHeader
        title="Inkomen"
        action={
          <div className="flex flex-wrap items-center gap-3">
            <MonthPicker value={ym} onChange={setYm} />
            <Button onClick={() => openNew('once')} className="hidden md:inline-flex">
              <IconPlus /> Inkomst toevoegen
            </Button>
          </div>
        }
      />

      <Card>
        <p className="text-sm text-muted">Verwacht in {monthName}</p>
        <p className="tabular mt-1 font-display text-[40px] font-bold leading-none tracking-tight">{formatEuro(month.total)}</p>
        <ProgressBar
          className="mt-5 h-2"
          value={month.total > 0 ? month.received / month.total : 0}
          label="Deel van het inkomen dat al binnen is"
        />
        <p className="mt-2.5 text-sm text-muted">
          <span className="tabular font-semibold text-ink">{formatEuro(month.received)}</span> ontvangen ·{' '}
          <span className="tabular">{formatEuro(month.expected)}</span> nog verwacht
        </p>
        {month.vat > 0 && (
          <p className="mt-3 rounded-2xl bg-tint px-3.5 py-2.5 text-[13px] text-[#FFB089]">
            Zet <span className="tabular font-semibold">{formatEuro(month.vat)}</span> apart voor de btw. Dat bedrag telt niet mee.
          </p>
        )}
      </Card>

      <div className="mt-4 max-w-md">
        <Segmented
          ariaLabel="Filter op persoon"
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'samen', label: 'Samen' },
            { value: 'jaimy', label: 'Jaimy' },
            { value: 'manouk', label: 'Manouk' },
          ]}
        />
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Card>
          <SectionTitle icon={<IconRepeat className="h-4 w-4" />}>Terugkerend</SectionTitle>
          {recurring.length === 0 ? (
            <p className="py-3 text-sm text-muted">Nog geen salaris of vaste klant.</p>
          ) : (
            <ul className="divide-y divide-line">
              {recurring.map((s) => {
                const thisMonth = recurringAmountInMonth(s, ym);
                const inactive = s.active === false;
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => openEdit(s)}
                      className={cx('flex min-h-16 w-full items-center gap-3 py-2.5 text-left', inactive && 'opacity-50')}
                    >
                      <Avatar person={s.person} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{s.name}</span>
                        <span className="block text-[13px] text-muted">
                          {inactive ? 'Gepauzeerd' : incomeFrequencyLabel(s)}
                          {s.vat && ' · excl. btw'}
                        </span>
                      </span>
                      <span className="shrink-0 text-right">
                        <span className="tabular block font-semibold">{formatEuro(netAmount(s))}</span>
                        {!inactive && thisMonth !== netAmount(s) && (
                          <span className="tabular block text-[12px] text-muted">
                            {thisMonth > 0 ? `${formatEuro(thisMonth)} in ${monthName}` : `niet in ${monthName}`}
                          </span>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <Button variant="ghost" className="mt-1 -ml-3" onClick={() => openNew('recurring')}>
            <IconPlus /> Terugkerend toevoegen
          </Button>
        </Card>

        <Card>
          <SectionTitle icon={<IconInvoice className="h-4 w-4" />}>Eenmalig · facturen</SectionTitle>
          {invoices.length === 0 ? (
            <p className="py-3 text-sm text-muted">Geen facturen in {monthName}.</p>
          ) : (
            <ul className="divide-y divide-line">
              {invoices.map((s) => {
                const paid = s.status === 'betaald';
                const date = parseISODate(s.date ?? '');
                return (
                  <li key={s.id} className="flex min-h-16 items-center gap-3 py-2.5">
                    <button type="button" onClick={() => openEdit(s)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                      <Avatar person={s.person} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{s.name}</span>
                        <span className="block text-[13px] text-muted">
                          {paid ? 'Ontvangen' : 'Verwacht'} {formatRelativeShort(date).toLowerCase()}
                          {s.vat && ' · excl. btw'}
                        </span>
                      </span>
                      <span className="tabular shrink-0 font-semibold">{formatEuro(netAmount(s))}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void setIncomeStatus(s.id, paid ? 'open' : 'betaald')}
                      aria-label={paid ? `${s.name} weer op open zetten` : `${s.name} markeren als betaald`}
                      className={cx(
                        'min-h-9 shrink-0 rounded-full px-3 text-[12px] font-semibold transition-colors',
                        paid ? 'bg-sage/15 text-sage' : 'bg-primary/15 text-[#FFB089]',
                      )}
                    >
                      {paid ? 'Betaald' : 'Open'}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <Button variant="ghost" className="mt-1 -ml-3" onClick={() => openNew('once')}>
            <IconPlus /> Factuur toevoegen
          </Button>
        </Card>
      </div>

      {h.incomes.length === 0 && (
        <div className="mt-4">
          <EmptyState
            title="Nog geen inkomsten"
            text="Voeg een salaris of vaste klant toe als terugkerend, en losse klussen als eenmalige factuur."
            action={
              <Button onClick={() => openNew('recurring')}>
                <IconPlus /> Eerste inkomst toevoegen
              </Button>
            }
          />
        </div>
      )}

      <IncomeSheet
        open={sheet.open}
        onClose={() => setSheet((s) => ({ ...s, open: false }))}
        source={sheet.source}
        me={h.me}
        defaultKind={sheet.kind}
      />
    </div>
  );
}
