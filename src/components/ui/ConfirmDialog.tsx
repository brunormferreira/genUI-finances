'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

export type ConfirmDialogTone = 'danger' | 'primary';

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: ConfirmDialogTone;
  icon?: ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
};

const toneStyles: Record<
  ConfirmDialogTone,
  { icon: string; confirm: string }
> = {
  danger: {
    icon: 'border-red-500/20 bg-red-500/10 text-red-300',
    confirm:
      'border border-red-500/30 bg-red-500/15 text-red-100 hover:bg-red-500/25 focus-visible:ring-red-400/40',
  },
  primary: {
    icon: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400',
    confirm:
      'bg-emerald-500 text-emerald-950 shadow-[0_8px_24px_-8px_rgba(16,185,129,0.6)] hover:bg-emerald-400 focus-visible:ring-emerald-400/40',
  },
};

/**
 * Modal de confirmação no estilo do app. Fecha com Esc, clique no backdrop ou
 * "Cancelar"; o foco vai para "Cancelar" ao abrir e volta ao elemento anterior
 * ao fechar.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancelar',
  tone = 'primary',
  icon,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCancelRef = useRef(onCancel);

  useEffect(() => {
    onCancelRef.current = onCancel;
  }, [onCancel]);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    cancelRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCancelRef.current();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocusRef.current?.focus();
    };
  }, [open]);

  if (!open || typeof document === 'undefined') return null;

  const styles = toneStyles[tone];

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900 p-5 text-left shadow-2xl shadow-black/60"
      >
        <div className="flex items-start gap-3">
          {icon && (
            <span
              aria-hidden="true"
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${styles.icon}`}
            >
              {icon}
            </span>
          )}
          <div className="min-w-0">
            <h2 id={titleId} className="text-sm font-semibold text-zinc-50">
              {title}
            </h2>
            <p
              id={descriptionId}
              className="mt-1.5 text-xs leading-relaxed text-zinc-400"
            >
              {description}
            </p>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded-lg border border-zinc-700 bg-zinc-950/60 px-3.5 py-2 text-xs font-medium text-zinc-200 transition hover:border-zinc-600 hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500/40"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 ${styles.confirm}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
