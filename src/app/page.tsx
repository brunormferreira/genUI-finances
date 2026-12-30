'use client';

import { useEffect, useRef, useState } from 'react';
import { generateDynamicScreen } from '@/app/actions/generate-ui';
import { DataPanel } from '@/components/finance/DataPanel';
import { GenUIRenderer } from '@/components/GenUIRenderer';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { RendererErrorBoundary } from '@/components/RendererErrorBoundary';
import { ResultEmptyState } from '@/components/ResultEmptyState';
import { ScreenRefineBar } from '@/components/ScreenRefineBar';
import { AlertIcon, SparklesIcon } from '@/components/ui/Icons';
import { getDataContext } from '@/lib/finance/analytics';
import { useTransactions } from '@/lib/finance/store';
import {
  clearStoredScreen,
  loadStoredScreen,
  saveStoredScreen,
  toScreenResult,
} from '@/lib/genui/screen-storage';
import type {
  GenerateScreenResult,
  SuccessfulScreenResult,
} from '@/lib/types';
import { MAX_PROMPT_LENGTH } from '@/lib/ui-schema';

const DEFAULT_PROMPT =
  'Visão geral das minhas finanças: saldo, fluxo de caixa, gastos por categoria e insights';

const PROMPT_SUGGESTIONS = [
  'Visão geral das minhas finanças',
  'Onde estou gastando mais?',
  'Saldo e fluxo de caixa',
  'Evolução dos últimos 6 meses',
  'Últimas 5 transações',
];

export default function HomePage() {
  const transactions = useTransactions();
  const dataContext = getDataContext(transactions);

  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const [result, setResult] = useState<GenerateScreenResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [refining, setRefining] = useState(false);
  const [refineError, setRefineError] = useState<string | null>(null);
  const requestIdRef = useRef(0);
  const clearedSessionRef = useRef<{
    result: GenerateScreenResult | null;
    prompt: string;
    refineError: string | null;
  } | null>(null);

  const busy = loading || refining;

  // Restaura a última tela gerada (validada pelo Zod) depois da hidratação.
  useEffect(() => {
    const stored = loadStoredScreen();
    if (stored) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage só existe no cliente
      setResult(toScreenResult(stored));
    }
  }, []);

  function applyResult(next: SuccessfulScreenResult) {
    setResult(next);
    saveStoredScreen(next);
  }

  // Ao limpar os dados, volta ao estado inicial: sem tela gerada, sem barra de
  // ajuste, sem tela persistida e com o prompt padrão. Guarda a sessão para o
  // Desfazer restaurá-la junto com os dados.
  function handleDataCleared() {
    clearedSessionRef.current = { result, prompt, refineError };
    requestIdRef.current += 1; // invalida requisições em andamento
    clearStoredScreen();
    setResult(null);
    setLoading(false);
    setRefining(false);
    setRefineError(null);
    setPrompt(DEFAULT_PROMPT);
  }

  function handleUndoClear() {
    const session = clearedSessionRef.current;
    clearedSessionRef.current = null;
    if (!session) return;

    setResult(session.result);
    setPrompt(session.prompt);
    setRefineError(session.refineError);
    if (session.result?.ok) saveStoredScreen(session.result);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt || busy) return;

    const requestId = ++requestIdRef.current;
    setLoading(true);
    setResult(null);
    setRefineError(null);

    try {
      const response = await generateDynamicScreen(trimmedPrompt, dataContext);
      // Ignora respostas de requisições antigas (evita corrida entre submits).
      if (requestId !== requestIdRef.current) return;
      if (response.ok) {
        applyResult(response);
      } else {
        setResult(response);
      }
    } catch {
      if (requestId !== requestIdRef.current) return;
      setResult({
        ok: false,
        error: 'Não foi possível gerar a interface agora. Tente novamente.',
      });
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }

  async function handleRefine(refinePrompt: string): Promise<boolean> {
    const trimmed = refinePrompt.trim();
    const currentScreen = result?.ok ? result.screen : null;
    if (!trimmed || !currentScreen || busy) return false;

    const requestId = ++requestIdRef.current;
    setRefining(true);
    setRefineError(null);

    try {
      const response = await generateDynamicScreen(
        trimmed,
        dataContext,
        currentScreen,
      );
      if (requestId !== requestIdRef.current) return false;

      if (response.ok) {
        applyResult(response);
        // Fallback significa que o ajuste não foi aceito: mantém o texto digitado.
        return !response.fallback;
      }

      setRefineError(response.error);
      return false;
    } catch {
      if (requestId !== requestIdRef.current) return false;
      setRefineError('Não foi possível aplicar o ajuste agora. Tente novamente.');
      return false;
    } finally {
      if (requestId === requestIdRef.current) {
        setRefining(false);
      }
    }
  }

  const canSubmit = !busy && prompt.trim().length > 0;
  const hasSession = result !== null || prompt !== DEFAULT_PROMPT;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,330px)_minmax(0,1fr)] lg:items-start lg:gap-6">
        <aside aria-label="Seus dados financeiros" className="lg:sticky lg:top-20">
          <DataPanel
            transactions={transactions}
            hasSession={hasSession}
            onClear={handleDataCleared}
            onUndoClear={handleUndoClear}
          />
        </aside>

        <div className="min-w-0 space-y-4">
          <section className="relative overflow-hidden rounded-2xl border border-emerald-500/15 bg-gradient-to-b from-zinc-900 to-zinc-900/50 p-5 shadow-[0_1px_0_0_rgba(255,255,255,0.04)_inset] sm:p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-emerald-500/10 blur-3xl"
            />

            <div className="relative">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-emerald-400/90">
                <SparklesIcon className="h-3.5 w-3.5" />
                Copiloto de telas
              </span>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-50 sm:text-[28px]">
                Suas finanças,{' '}
                <span className="text-emerald-400">do seu jeito.</span>
              </h1>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-zinc-400">
                Descreva a visualização que você quer ver. A IA escolhe os cards
                e o app calcula os números com os seus dados.
              </p>

              <form
                onSubmit={handleSubmit}
                className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-end"
              >
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex items-baseline justify-between gap-2">
                    <label
                      htmlFor="genui-prompt"
                      className="text-xs font-medium text-zinc-400"
                    >
                      O que você quer visualizar?
                    </label>
                    <span
                      id="genui-prompt-hint"
                      className="text-[11px] tabular-nums text-zinc-600"
                    >
                      {prompt.length}/{MAX_PROMPT_LENGTH}
                    </span>
                  </div>
                  <input
                    id="genui-prompt"
                    type="text"
                    value={prompt}
                    onChange={(event) => setPrompt(event.target.value)}
                    maxLength={MAX_PROMPT_LENGTH}
                    disabled={busy}
                    aria-describedby="genui-prompt-hint"
                    placeholder="Ex.: Mostre meu saldo e as últimas 5 transações"
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500/70 focus:outline-none focus:ring-2 focus:ring-emerald-500/15 disabled:opacity-60"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-emerald-950 shadow-[0_8px_24px_-8px_rgba(16,185,129,0.6)] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
                >
                  {loading ? (
                    <svg
                      className="h-4 w-4 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeOpacity="0.25"
                      />
                      <path
                        d="M21 12a9 9 0 00-9-9"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </svg>
                  ) : (
                    <SparklesIcon className="h-4 w-4" />
                  )}
                  {loading ? 'Gerando...' : 'Gerar tela'}
                </button>
              </form>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {PROMPT_SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    disabled={busy}
                    onClick={() => setPrompt(suggestion)}
                    className="cursor-pointer rounded-full border border-zinc-800 bg-zinc-950/60 px-2.5 py-1 text-[11px] text-zinc-400 transition hover:border-emerald-500/30 hover:text-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <div aria-live="polite" aria-busy={loading} className="min-h-6">
            {loading && <LoadingSkeleton />}

            {!loading && result && !result.ok && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-red-900/70 bg-red-950/40 p-4 text-sm text-red-200"
              >
                <AlertIcon className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
                <div>
                  <p className="font-medium">Não foi possível gerar a tela</p>
                  <p className="mt-0.5 text-red-300/80">{result.error}</p>
                </div>
              </div>
            )}

            {!loading && result?.ok && (
              <>
                {result.fallback && (
                  <div
                    role="status"
                    className="mb-3 flex items-start gap-3 rounded-xl border border-amber-900/70 bg-amber-950/30 p-4 text-sm text-amber-200"
                  >
                    <AlertIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    <p>{result.warning}</p>
                  </div>
                )}
                <RendererErrorBoundary resetKey={result.screen}>
                  <GenUIRenderer
                    screen={result.screen}
                    transactions={transactions}
                  />
                </RendererErrorBoundary>
                <ScreenRefineBar
                  busy={busy}
                  error={refineError}
                  onRefine={handleRefine}
                />
              </>
            )}

            {!loading && !result && <ResultEmptyState />}
          </div>
        </div>
      </div>
    </main>
  );
}
