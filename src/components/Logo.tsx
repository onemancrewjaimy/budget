/** Kop met jullie namen in plaats van een beeldmerk. */
export function Logo({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const lg = size === 'lg';
  return (
    <span className={`inline-flex flex-col ${lg ? 'items-center' : 'items-start'}`}>
      <span className={`font-semibold uppercase tracking-[0.14em] text-primary ${lg ? 'text-[13px]' : 'text-[11px]'}`}>
        Nummertje 31
      </span>
      <span className={`font-display font-bold leading-tight tracking-tight text-ink ${lg ? 'text-[32px]' : 'text-xl'}`}>
        Jaimy &amp; Manouk
      </span>
    </span>
  );
}
