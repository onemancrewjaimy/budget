import { useMemo, useState } from 'react';
import { FixedCostSheet } from '../components/FixedCostSheet';
import { IconPlus } from '../components/Icons';
import { Button, Card, Dot, EmptyState, PageHeader, PageSkeleton, Segmented, cx } from '../components/ui';
import { useHousehold } from '../hooks/useHousehold';
import { alreadyPaidTotal, filterByPayer, fixedMonthlyTotal, groupFixedByCategory, round2, type PayerFilter } from '../lib/calc';
import { CATEGORY_META, PAYER_LABEL } from '../lib/categories';
import { formatEuro } from '../lib/format';
import type { FixedCost } from '../lib/types';

export default function FixedCostsPage() {
  const h = useHousehold();
  const [filter, setFilter] = useState<PayerFilter>('alles');
  const [sheet, setSheet] = useState<{ open: boolean; cost: FixedCost | null }>({ open: false, cost: null });

  const filtered = useMemo(() => filterByPayer(h.fixedCosts, filter), [h.fixedCosts, filter]);
  const groups = useMemo(() => groupFixedByCategory(filtered), [filtered]);
  const monthly = fixedMonthlyTotal(filtered);
  const paid = alreadyPaidTotal(filtered, new Date());

  if (h.loading) return <PageSkeleton />;

  const openNew = () => setSheet({ open: true, cost: null });

  return (
    <div>
      <PageHeader
        title="Vaste lasten"
        subtitle="Alles wat elke maand vanzelf de deur uit gaat."
        action={
          <Button onClick={openNew}>
            <IconPlus /> Toevoegen
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
        <Card className="col-span-2 md:col-span-1">
          <p className="text-sm font-semibold text-muted">Per maand</p>
          <p className="tabular mt-2 font-display text-3xl font-bold">{formatEuro(monthly)}</p>
        </Card>
        <Card>
          <p className="text-sm font-semibold text-muted">Per jaar</p>
          <p className="tabular mt-2 font-display text-2xl font-bold md:text-3xl">{formatEuro(round2(monthly * 12))}</p>
        </Card>
        <Card>
          <p className="text-sm font-semibold text-muted">Al afgeschreven</p>
          <p className="tabular mt-2 font-display text-2xl font-bold md:text-3xl">{formatEuro(paid)}</p>
          <p className="tabular mt-1 text-[13px] text-muted">nog {formatEuro(round2(monthly - paid))} deze maand</p>
        </Card>
      </div>

      <div className="mt-6 max-w-md">
        <Segmented
          ariaLabel="Filter op betaler"
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'alles', label: 'Alles' },
            { value: 'samen', label: 'Samen' },
            { value: 'jaimy', label: 'Jaimy' },
            { value: 'manouk', label: 'Manouk' },
          ]}
        />
      </div>

      <div className="mt-6 space-y-4">
        {groups.length === 0 ? (
          <EmptyState
            title={h.fixedCosts.length === 0 ? 'Nog geen vaste lasten' : 'Niets gevonden'}
            text={
              h.fixedCosts.length === 0
                ? 'Voeg jullie huur, verzekeringen en abonnementen toe om grip te krijgen op de maand.'
                : 'Er zijn geen vaste lasten voor dit filter.'
            }
            action={
              h.fixedCosts.length === 0 ? (
                <Button onClick={openNew}>
                  <IconPlus /> Eerste vaste last
                </Button>
              ) : undefined
            }
          />
        ) : (
          groups.map((g) => (
            <Card key={g.category} className="p-0 md:p-0">
              <div className="flex items-center gap-3 px-5 pb-2 pt-5 md:px-6">
                <Dot color={CATEGORY_META[g.category].color} className="h-3 w-3" />
                <h2 className="flex-1 font-display text-lg font-bold">{CATEGORY_META[g.category].label}</h2>
                <span className="tabular text-sm font-semibold text-muted">{formatEuro(g.subtotal)}</span>
              </div>
              <ul className="pb-2">
                {g.items.map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => setSheet({ open: true, cost: c })}
                      className={cx(
                        'flex min-h-14 w-full items-center gap-3 px-5 py-2.5 text-left transition-colors hover:bg-bg md:px-6',
                        c.active === false && 'opacity-50',
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{c.name}</p>
                        <p className="text-[13px] text-muted">
                          Dag {c.dayOfMonth} · {PAYER_LABEL[c.payer]}
                          {c.active === false && ' · Gepauzeerd'}
                        </p>
                      </div>
                      <span className="tabular font-semibold">{formatEuro(c.amount)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          ))
        )}
      </div>

      <FixedCostSheet open={sheet.open} cost={sheet.cost} onClose={() => setSheet((s) => ({ ...s, open: false }))} />
    </div>
  );
}
