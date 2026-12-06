import { addMonths, currentYearMonth, isSameYearMonth, type YearMonth } from '../lib/calc';
import { formatMonthYear } from '../lib/format';
import { IconChevronLeft, IconChevronRight } from './Icons';
import { IconButton } from './ui';

export function MonthPicker({ value, onChange }: { value: YearMonth; onChange: (v: YearMonth) => void }) {
  const isCurrent = isSameYearMonth(value, currentYearMonth());
  return (
    <div className="flex items-center gap-1 rounded-full border border-line bg-card p-1">
      <IconButton label="Vorige maand" onClick={() => onChange(addMonths(value, -1))} className="h-10 w-10">
        <IconChevronLeft />
      </IconButton>
      <button
        type="button"
        onClick={() => onChange(currentYearMonth())}
        disabled={isCurrent}
        title={isCurrent ? undefined : 'Terug naar deze maand'}
        className="min-h-10 min-w-36 rounded-full px-2 text-center text-[15px] font-semibold disabled:cursor-default"
      >
        {formatMonthYear(value.year, value.month)}
      </button>
      <IconButton label="Volgende maand" onClick={() => onChange(addMonths(value, 1))} className="h-10 w-10">
        <IconChevronRight />
      </IconButton>
    </div>
  );
}
