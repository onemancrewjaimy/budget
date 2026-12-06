const euroWhole = new Intl.NumberFormat('nl-NL', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});
const euroCents = new Intl.NumberFormat('nl-NL', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** `€ 1.240` of `€ 12,50` – decimalen alleen als ze nodig zijn. */
export function formatEuro(value: number): string {
  const n = Math.round((Number.isFinite(value) ? value : 0) * 100) / 100;
  const hasCents = Math.abs(n - Math.trunc(n)) > 0.000001;
  return (hasCents ? euroCents : euroWhole).format(n === 0 ? 0 : n);
}

export function formatPercent(value: number): string {
  return `${Math.round(Number.isFinite(value) ? value : 0)}%`;
}

/** Leest bedragen als `12,50`, `1.240`, `1.240,50` of `12.5`. */
export function parseAmount(input: string): number | null {
  let s = input.trim().replace(/[€\s]/g, '');
  if (!s) return null;
  if (s.includes(',')) {
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
    s = s.replace(/\./g, '');
  }
  if (!/^-?\d*\.?\d+$/.test(s)) return null;
  const n = Number(s);
  if (!Number.isFinite(n)) return null;
  return Math.round(n * 100) / 100;
}

/** Bedrag voor in een invoerveld: `12,5` */
export function toInputAmount(value: number | undefined | null): string {
  if (value === undefined || value === null || !Number.isFinite(value) || value === 0) return '';
  return String(value).replace('.', ',');
}

export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

const monthYearFmt = new Intl.DateTimeFormat('nl-NL', { month: 'long', year: 'numeric' });
const monthFmt = new Intl.DateTimeFormat('nl-NL', { month: 'long' });
const dayHeadingFmt = new Intl.DateTimeFormat('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' });
const shortDateFmt = new Intl.DateTimeFormat('nl-NL', { weekday: 'short', day: 'numeric', month: 'short' });
const shortMonthFmt = new Intl.DateTimeFormat('nl-NL', { month: 'short' });

/** `December 2026` */
export function formatMonthYear(year: number, month: number): string {
  return capitalize(monthYearFmt.format(new Date(year, month, 1)));
}

/** `december` */
export function formatMonthName(year: number, month: number): string {
  return monthFmt.format(new Date(year, month, 1));
}

/** `mrt` */
export function formatShortMonth(d: Date): string {
  return shortMonthFmt.format(d).replace('.', '');
}

function sameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** `Vandaag`, `Gisteren` of `Vrijdag 5 december` */
export function formatDayHeading(iso: string, now = new Date()): string {
  const d = parseISODate(iso);
  if (sameDay(d, now)) return 'Vandaag';
  const y = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  if (sameDay(d, y)) return 'Gisteren';
  const text = dayHeadingFmt.format(d);
  return capitalize(d.getFullYear() === now.getFullYear() ? text : `${text} ${d.getFullYear()}`);
}

/** `Vandaag`, `Morgen` of `ma 8 dec` */
export function formatRelativeShort(d: Date, now = new Date()): string {
  if (sameDay(d, now)) return 'Vandaag';
  const t = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  if (sameDay(d, t)) return 'Morgen';
  return shortDateFmt.format(d).replace(/\./g, '');
}
