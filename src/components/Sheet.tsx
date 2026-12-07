import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { errorMessage } from '../lib/errors';
import { IconX } from './Icons';
import { Button, ErrorBanner, IconButton } from './ui';

/** Bottom sheet op mobiel, gecentreerde modal vanaf 768px. */
export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6">
      <div className="anim-fade absolute inset-0 bg-black/60 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="anim-sheet relative max-h-[92dvh] w-full overflow-y-auto overscroll-contain rounded-t-[32px] border-t border-white/10 bg-panel shadow-[inset_0_1px_0_rgb(255_255_255/0.08)] px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-3 md:max-w-lg md:rounded-[28px] md:p-7"
      >
        <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-primary md:hidden" aria-hidden="true" />
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold">{title}</h2>
          <IconButton label="Sluiten" onClick={onClose} className="-mr-2">
            <IconX />
          </IconButton>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

/** Bevestigingsvenster voor verwijderen. */
export function ConfirmSheet({
  open,
  onClose,
  title,
  message,
  confirmLabel = 'Verwijderen',
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  onConfirm: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setBusy(false);
      setError(null);
    }
  }, [open]);

  const confirm = async () => {
    setBusy(true);
    setError(null);
    try {
      await onConfirm();
      onClose();
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  };

  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <p className="text-[15px] text-muted">{message}</p>
      {error && (
        <div className="mt-4">
          <ErrorBanner message={error} />
        </div>
      )}
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onClose} disabled={busy}>
          Annuleren
        </Button>
        <Button variant="danger" onClick={confirm} disabled={busy}>
          {busy ? 'Bezig…' : confirmLabel}
        </Button>
      </div>
    </Sheet>
  );
}
