import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react';
import { PEOPLE } from '../config';
import { errorMessage } from '../lib/errors';
import type { Person } from '../lib/types';
import { IconAlert } from './Icons';

export function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

/* ---------- Kaarten ---------- */

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cx('glass rounded-[26px] p-5 md:p-6', className)}>{children}</section>;
}

export function CardTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="text-sm font-semibold text-muted">{children}</h2>
      {action}
    </div>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4 md:mb-8">
      <div className="min-w-0">
        <h1 className="font-display text-[32px] font-bold leading-tight tracking-tight md:text-[40px]">{title}</h1>
        {subtitle && <p className="mt-1 text-[15px] text-muted">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}

/* ---------- Knoppen ---------- */

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'light';

const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-on-primary hover:bg-primary-dark',
  secondary: 'border border-line bg-card text-ink hover:border-ink/30',
  ghost: 'text-muted hover:bg-line/50 hover:text-ink',
  danger: 'bg-[#D64532] text-white hover:bg-[#B93A29]',
  light: 'bg-tint text-ink hover:bg-primary/25',
};

export function Button({
  variant = 'primary',
  block,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; block?: boolean }) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50',
        buttonVariants[variant],
        block && 'w-full',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function IconButton({
  label,
  children,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx(
        'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-line/50 hover:text-ink disabled:opacity-40',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ---------- Formulieren ---------- */

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-[13px] text-muted">{hint}</span>}
    </label>
  );
}

export const inputClass =
  'block w-full min-w-0 min-h-12 rounded-2xl border border-line bg-white/[0.06] px-4 text-base text-ink placeholder:text-muted/70 outline-none transition focus:border-primary focus:bg-white/[0.09] focus:ring-2 focus:ring-primary/20';

export function TextInput({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cx(inputClass, className)} {...rest} />;
}

export function AmountInput({
  value,
  onChange,
  large,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> & {
  value: string;
  onChange: (v: string) => void;
  large?: boolean;
}) {
  return (
    <div className="relative">
      <span
        className={cx(
          'pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted',
          large ? 'font-display text-3xl' : 'text-base',
        )}
      >
        €
      </span>
      <input
        type="text"
        inputMode="decimal"
        autoComplete="off"
        placeholder="0"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/[^\d.,]/g, ''))}
        className={cx(inputClass, large ? 'min-h-20 pl-11 font-display text-4xl font-bold' : 'pl-9')}
        {...rest}
      />
    </div>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: { value: T; label: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  ariaLabel?: string;
}) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className="flex gap-1 rounded-full border border-line bg-black/30 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cx(
            'inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 text-sm font-medium transition-colors',
            value === o.value ? 'bg-white/[0.14] font-semibold text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.1)]' : 'text-muted hover:text-ink',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function ChipGroup<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: { value: T; label: string; color?: string }[];
  value: T;
  onChange: (v: T) => void;
  ariaLabel?: string;
}) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const active = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cx(
              'inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors',
              active ? 'border-primary bg-primary/15 text-[#FFB089]' : 'border-line bg-white/[0.05] text-ink hover:border-ink/30',
            )}
          >
            {o.color && (
              <span
                className={cx('h-2.5 w-2.5 rounded-full', active && 'ring-2 ring-[#FFB089]/60')}
                style={{ background: o.color }}
              />
            )}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex min-h-11 w-full items-center justify-between gap-4 text-left"
    >
      <span className="text-sm font-medium">{label}</span>
      <span className={cx('relative h-7 w-12 rounded-full transition-colors', checked ? 'bg-primary' : 'bg-line')}>
        <span
          className={cx(
            'absolute top-1 h-5 w-5 rounded-full bg-white transition-all',
            checked ? 'left-6' : 'left-1',
          )}
        />
      </span>
    </button>
  );
}

/* ---------- Personen ---------- */

export function Avatar({ person, size = 'md' }: { person: Person; size?: 'sm' | 'md' }) {
  const p = PEOPLE[person];
  return (
    <span
      title={p.name}
      className={cx(
        'inline-flex shrink-0 items-center justify-center rounded-full font-semibold ring-2 ring-bg',
        size === 'sm' ? 'h-7 w-7 text-xs' : 'h-9 w-9 text-sm',
      )}
      style={{ background: p.color, color: p.textColor }}
    >
      {p.initial}
    </span>
  );
}

export function AvatarPair({ size }: { size?: 'sm' | 'md' }) {
  return (
    <span className="flex -space-x-2">
      <Avatar person="jaimy" size={size} />
      <Avatar person="manouk" size={size} />
    </span>
  );
}

/* ---------- Visueel ---------- */

export function ProgressBar({
  value,
  color = '#F2611D',
  track = 'rgba(255,255,255,0.1)',
  className,
  label,
}: {
  value: number;
  color?: string;
  track?: string;
  className?: string;
  label?: string;
}) {
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className={cx('h-2.5 w-full overflow-hidden rounded-full', className)}
      style={{ background: track }}
    >
      <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

export function ProgressRing({
  value,
  size = 96,
  stroke = 10,
  color = '#F2611D',
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.min(1, Math.max(0, value));
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v)}
          style={{ transition: 'stroke-dashoffset .6s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx('animate-pulse rounded-[24px] bg-line/60', className)} />;
}

export function PageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Laden…">
      <Skeleton className="mb-6 h-10 w-48 rounded-xl" />
      <Skeleton className="mb-4 h-44" />
      <div className="grid gap-4 md:grid-cols-3">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
      <Skeleton className="mt-4 h-64" />
    </div>
  );
}

export function ErrorBanner({ error, message }: { error?: unknown; message?: string }) {
  if (!error && !message) return null;
  return (
    <div role="alert" className="flex items-start gap-3 rounded-2xl border border-danger/35 bg-danger/10 px-4 py-3 text-sm text-ink">
      <IconAlert className="mt-0.5 h-5 w-5 shrink-0 text-danger" />
      <span>{message ?? errorMessage(error)}</span>
    </div>
  );
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="rounded-[24px] border border-dashed border-line px-6 py-10 text-center">
      <p className="font-display text-lg font-bold">{title}</p>
      {text && <p className="mx-auto mt-1 max-w-sm text-sm text-muted">{text}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function Dot({ color, className }: { color: string; className?: string }) {
  return <span className={cx('inline-block h-2.5 w-2.5 shrink-0 rounded-full', className)} style={{ background: color }} />;
}
