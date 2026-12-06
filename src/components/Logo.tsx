import { IconPot } from './Icons';

export function Logo({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const box = size === 'lg' ? 'h-12 w-12 rounded-[16px]' : 'h-9 w-9 rounded-xl';
  const icon = size === 'lg' ? 'h-7 w-7' : 'h-5 w-5';
  const text = size === 'lg' ? 'text-[28px]' : 'text-xl';
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className={`inline-flex items-center justify-center bg-primary text-white ${box}`}>
        <IconPot className={icon} />
      </span>
      <span className={`font-display font-bold tracking-tight text-ink ${text}`}>ons potje</span>
    </span>
  );
}
