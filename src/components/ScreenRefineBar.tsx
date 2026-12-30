'use client';

import { useState } from 'react';
import { SparklesIcon } from '@/components/ui/Icons';
import { MAX_PROMPT_LENGTH } from '@/lib/ui-schema';

export const REFINE_SUGGESTIONS = [
  'Só o mês atual',
  'Usar os últimos 3 meses',
  'Trocar o gráfico para pizza',
  'Deixar só o saldo',
] as const;

type ScreenRefineBarProps = {
  busy: boolean;
  error: string | null;
  /** Retorna true quando o ajuste foi aplicado (limpa o campo). */
  onRefine: (prompt: string) => Promise<boolean>;
};

export function ScreenRefineBar({ busy, error, onRefine }: ScreenRefineBarProps) {
  const [prompt, setPrompt] = useState('');
  const [applying, setApplying] = useState(false);

  const disabled = busy || applying;
  const canSubmit = !disabled && prompt.trim().length > 0;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = prompt.trim();
    if (!trimmed || disabled) return;

    setApplying(true);
    try {
      const applied = await onRefine(trimmed);
      if (applied) setPrompt('');
    } finally {
      setApplying(false);
    }
  }

  return (
    <section
      aria-label="Ajustar tela atual"
      className="mt-4 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4"
    >
      <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
        <SparklesIcon className="h-3.5 w-3.5 text-emerald-400" />
        Ajustar tela atual
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:items-center"
      >
        <input
          type="text"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          maxLength={MAX_PROMPT_LENGTH}
          disabled={disabled}
          aria-label="Pedido de ajuste da tela atual"
          placeholder='Ex.: "Só os últimos 3 meses" ou "Troca o gráfico para pizza"'
          className="min-w-0 flex-1 rounded-lg border border-zinc-800 bg-zinc-950/80 px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500/70 focus:outline-none focus:ring-2 focus:ring-emerald-500/15 disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={!canSubmit}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {applying ? 'Aplicando...' : 'Aplicar ajuste'}
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-2 text-xs text-red-300">
          {error}
        </p>
      )}

      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {REFINE_SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            disabled={disabled}
            onClick={() => setPrompt(suggestion)}
            className="cursor-pointer rounded-full border border-zinc-800 bg-zinc-950/60 px-2.5 py-1 text-[11px] text-zinc-400 transition hover:border-emerald-500/30 hover:text-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {suggestion}
          </button>
        ))}
      </div>
    </section>
  );
}
