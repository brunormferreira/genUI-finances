'use client';

import { useRef, useState } from 'react';
import {
  DownloadIcon,
  ListIcon,
  LockIcon,
  PlusIcon,
  SparklesIcon,
  TrashIcon,
  UploadIcon,
  WalletIcon,
} from '@/components/ui/Icons';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { getDataContext } from '@/lib/finance/analytics';
import { CSV_TEMPLATE, parseTransactionsCsv } from '@/lib/finance/csv';
import type { Transaction } from '@/lib/finance/schema';
import { isSeedData, SEED_TRANSACTIONS } from '@/lib/finance/seed';
import {
  addTransactions,
  clearTransactions,
  getTransactionsSnapshot,
  loadSeedTransactions,
  replaceTransactions,
} from '@/lib/finance/store';
import { formatMonthLabel } from '@/lib/format';
import { TransactionForm } from './TransactionForm';
import { TransactionList } from './TransactionList';

type Feedback = {
  type: 'success' | 'error';
  message: string;
  details?: string[];
};

type UndoAction = {
  previous: Transaction[];
  /** Referência do store logo após a ação; se mudar, o desfazer expira. */
  after: Transaction[];
  source: 'seed' | 'clear';
};

const toggleClass =
  'inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-900 disabled:cursor-not-allowed disabled:opacity-50 aria-expanded:border-emerald-500/30 aria-expanded:bg-emerald-500/10 aria-expanded:text-emerald-300';

const textButtonClass =
  'inline-flex items-center gap-1 rounded text-[11px] font-medium text-zinc-400 transition hover:text-zinc-100 disabled:cursor-not-allowed disabled:opacity-40';

function Stat({
  label,
  value,
  title,
  small = false,
}: {
  label: string;
  value: string | number;
  title?: string;
  small?: boolean;
}) {
  return (
    <div className="rounded-lg border border-white/5 bg-zinc-950/50 px-3 py-2">
      <dt className="text-[10px] font-medium uppercase tracking-wider text-zinc-600">
        {label}
      </dt>
      <dd
        title={title ?? String(value)}
        className={`mt-0.5 truncate font-semibold tabular-nums text-zinc-100 ${
          small ? 'text-xs leading-5' : 'text-sm'
        }`}
      >
        {value}
      </dd>
    </div>
  );
}

function countLabel(n: number, singular: string, plural: string): string {
  return `${n} ${n === 1 ? singular : plural}`;
}

export function DataPanel({
  transactions,
  hasSession = false,
  onClear,
  onUndoClear,
}: {
  transactions: Transaction[];
  /** Indica se há tela gerada ou prompt customizado para resetar no Limpar. */
  hasSession?: boolean;
  /** Chamado ao limpar os dados, para a página voltar ao estado inicial. */
  onClear?: () => void;
  /** Chamado ao desfazer um Limpar, para restaurar a sessão anterior. */
  onUndoClear?: () => void;
}) {
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [undo, setUndo] = useState<UndoAction | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showList, setShowList] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'seed' | 'clear' | null>(
    null,
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  // O desfazer só vale enquanto os dados forem exatamente os da ação original.
  const canUndo = undo !== null && transactions === undo.after;
  // Se os dados já são os de exemplo, recarregar não perde nada.
  const alreadySeed = isSeedData(transactions);
  // Só há algo real a perder se existem transações diferentes do exemplo.
  const hasUserData = transactions.length > 0 && !alreadySeed;
  const count = transactions.length;
  const countText = countLabel(count, 'transação', 'transações');
  const canClear = count > 0 || hasSession;
  const clearIsSessionOnly = count === 0;

  const { categorias, contasComDados, periodo } = getDataContext(transactions);
  const startMonth = periodo?.de.slice(0, 7);
  const endMonth = periodo?.ate.slice(0, 7);
  const periodLabel =
    !startMonth || !endMonth
      ? '—'
      : startMonth === endMonth
        ? formatMonthLabel(startMonth)
        : `${formatMonthLabel(startMonth)} – ${formatMonthLabel(endMonth)}`;

  function performLoadSeed() {
    const previous = getTransactionsSnapshot();
    const seedCount = loadSeedTransactions();

    // Não oferece Desfazer se o conjunto anterior era vazio ou já era o
    // próprio exemplo (nada de valor seria recuperado).
    if (previous.length > 0 && !isSeedData(previous)) {
      setUndo({ previous, after: getTransactionsSnapshot(), source: 'seed' });
    } else {
      setUndo(null);
    }

    const seedLabel = countLabel(seedCount, 'transação', 'transações');
    setFeedback({
      type: 'success',
      message:
        previous.length > 0
          ? `${seedLabel} de exemplo carregadas (${
              previous.length === 1
                ? 'substituiu a anterior'
                : `substituíram as ${previous.length} anteriores`
            }).`
          : `${seedLabel} de exemplo carregadas.`,
    });
  }

  function performClear() {
    const previous = getTransactionsSnapshot();
    clearTransactions();
    setUndo({ previous, after: getTransactionsSnapshot(), source: 'clear' });
    onClear?.();

    if (previous.length === 0) {
      setFeedback({
        type: 'success',
        message: 'Sessão encerrada: tela gerada e prompt voltaram ao padrão.',
      });
      return;
    }

    setFeedback({
      type: 'success',
      message: `${countLabel(previous.length, 'transação', 'transações')} ${
        previous.length === 1 ? 'removida' : 'removidas'
      } deste navegador.`,
    });
  }

  function handleLoadSeedClick() {
    if (alreadySeed) {
      // Recarregar não mudaria nada e só trocaria os ids.
      setUndo(null);
      setFeedback({
        type: 'success',
        message: 'Os dados atuais já são os de exemplo.',
      });
      return;
    }
    if (hasUserData) {
      setConfirmAction('seed');
      return;
    }
    performLoadSeed();
  }

  function handleClearClick() {
    if (!canClear) return;
    setConfirmAction('clear');
  }

  function handleConfirm() {
    const action = confirmAction;
    setConfirmAction(null);
    if (action === 'seed') performLoadSeed();
    else if (action === 'clear') performClear();
  }

  function handleUndo() {
    if (!canUndo || !undo) return;
    const undone = undo;
    replaceTransactions(undone.previous);
    setUndo(null);
    if (undone.source === 'clear') onUndoClear?.();
    setFeedback({
      type: 'success',
      message:
        undone.source === 'clear' && undone.previous.length === 0
          ? 'Ação desfeita: a sessão anterior foi restaurada.'
          : 'Ação desfeita: seus dados anteriores foram restaurados.',
    });
  }

  function handleDownloadTemplate() {
    const blob = new Blob([CSV_TEMPLATE], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'modelo-transacoes.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  async function handleImportFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const { transactions: imported, errors } = parseTransactionsCsv(text);

      if (imported.length > 0) addTransactions(imported);

      if (errors.length > 0) {
        const details = errors
          .slice(0, 5)
          .map((error) => `Linha ${error.line}: ${error.message}`);
        if (errors.length > 5) {
          details.push(`... e mais ${errors.length - 5} erro(s).`);
        }
        setFeedback({
          type: imported.length > 0 ? 'success' : 'error',
          message:
            imported.length > 0
              ? `${imported.length} transação(ões) importada(s) de “${file.name}”; ${errors.length} linha(s) ignorada(s).`
              : `Nenhuma transação importada de “${file.name}”.`,
          details,
        });
      } else if (imported.length === 0) {
        setFeedback({
          type: 'error',
          message: `Nenhuma transação encontrada em “${file.name}”.`,
        });
      } else {
        setFeedback({
          type: 'success',
          message: `${imported.length} transação(ões) importada(s) de “${file.name}”.`,
        });
      }
    } catch {
      setFeedback({
        type: 'error',
        message: 'Não foi possível ler o arquivo. Verifique se é um CSV de texto.',
      });
    }
  }

  return (
    <section
      aria-labelledby="data-panel-title"
      className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-4 shadow-[0_1px_0_0_rgba(255,255,255,0.03)_inset]"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/15 bg-emerald-500/10 text-emerald-400">
            <WalletIcon className="h-4 w-4" />
          </span>
          <div>
            <h2
              id="data-panel-title"
              className="text-sm font-semibold text-zinc-100"
            >
              Seus dados
            </h2>
            <p className="text-[11px] text-zinc-500">
              Salvos apenas neste navegador
            </p>
          </div>
        </div>
        <span className="rounded-full border border-zinc-800 bg-zinc-950/60 px-2.5 py-0.5 text-[11px] tabular-nums text-zinc-400">
          {transactions.length} itens
        </span>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-2">
        <Stat label="Transações" value={transactions.length} />
        <Stat label="Categorias" value={categorias.length} />
        <Stat label="Contas ativas" value={contasComDados.length} />
        <Stat label="Período" value={periodLabel} small />
      </dl>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          aria-expanded={showForm}
          aria-controls="tx-form-panel"
          onClick={() => setShowForm((open) => !open)}
          className={toggleClass}
        >
          <PlusIcon className="h-3.5 w-3.5" />
          {showForm ? 'Fechar' : 'Adicionar'}
        </button>

        <button
          type="button"
          aria-expanded={showList}
          aria-controls="tx-list-panel"
          onClick={() => setShowList((open) => !open)}
          className={toggleClass}
        >
          <ListIcon className="h-3.5 w-3.5" />
          {showList ? 'Ocultar' : 'Transações'}
        </button>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 px-0.5">
        <input
          ref={fileInputRef}
          id="csv-import"
          type="file"
          accept=".csv,text/csv"
          onChange={handleImportFile}
          className="sr-only"
        />
        <label htmlFor="csv-import" className={`${textButtonClass} cursor-pointer`}>
          <UploadIcon className="h-3.5 w-3.5" />
          Importar CSV
        </label>

        <button
          type="button"
          onClick={handleLoadSeedClick}
          className={textButtonClass}
        >
          <SparklesIcon className="h-3.5 w-3.5" />
          {hasUserData ? 'Substituir por exemplo' : 'Exemplo'}
        </button>

        <button
          type="button"
          onClick={handleDownloadTemplate}
          className={textButtonClass}
        >
          <DownloadIcon className="h-3.5 w-3.5" />
          Modelo CSV
        </button>

        <button
          type="button"
          onClick={handleClearClick}
          disabled={!canClear}
          className={`${textButtonClass} hover:text-red-300`}
        >
          <TrashIcon className="h-3.5 w-3.5" />
          Limpar
        </button>
      </div>

      {transactions.length === 0 && !showForm && (
        <p className="mt-3 rounded-lg border border-dashed border-zinc-800 px-3 py-2.5 text-xs leading-relaxed text-zinc-500">
          Nenhuma transação ainda. Carregue os dados de exemplo, importe um CSV
          ou adicione manualmente.
        </p>
      )}

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`mt-3 rounded-lg border p-3 text-xs ${
            feedback.type === 'error'
              ? 'border-red-900 bg-red-950/40 text-red-300'
              : 'border-emerald-900 bg-emerald-950/30 text-emerald-200'
          }`}
        >
          <p>{feedback.message}</p>
          {feedback.details && feedback.details.length > 0 && (
            <ul className="mt-1 list-disc space-y-0.5 pl-4">
              {feedback.details.map((detail) => (
                <li key={detail}>{detail}</li>
              ))}
            </ul>
          )}
          {canUndo && (
            <button
              type="button"
              onClick={handleUndo}
              className="mt-2 inline-flex cursor-pointer items-center rounded-md border border-emerald-400/30 bg-emerald-400/10 px-2 py-1 text-[11px] font-semibold text-emerald-100 transition hover:bg-emerald-400/20"
            >
              Desfazer
            </button>
          )}
        </div>
      )}

      {showForm && (
        <div id="tx-form-panel">
          <TransactionForm categories={categorias} />
        </div>
      )}

      {showList && (
        <div id="tx-list-panel">
          <TransactionList transactions={transactions} />
        </div>
      )}

      <p className="mt-4 flex items-start gap-1.5 border-t border-white/5 pt-3 text-[11px] leading-relaxed text-zinc-600">
        <LockIcon className="mt-0.5 h-3 w-3 shrink-0" />
        A IA recebe só metadados (categorias, contas, contagem e período).
        Valores e descrições nunca saem do navegador.
      </p>

      <ConfirmDialog
        open={confirmAction === 'seed'}
        tone="primary"
        icon={<SparklesIcon className="h-4 w-4" />}
        title="Substituir por dados de exemplo?"
        description={`${countText} ${count === 1 ? 'atual será substituída' : 'atuais serão substituídas'} por ${SEED_TRANSACTIONS.length} transações de demonstração. Você pode desfazer em seguida.`}
        confirmLabel="Substituir"
        onConfirm={handleConfirm}
        onCancel={() => setConfirmAction(null)}
      />

      <ConfirmDialog
        open={confirmAction === 'clear'}
        tone="danger"
        icon={<TrashIcon className="h-4 w-4" />}
        title={
          clearIsSessionOnly ? 'Encerrar sessão atual?' : 'Limpar todos os dados?'
        }
        description={
          clearIsSessionOnly
            ? 'A tela gerada e o prompt serão removidos. Você pode desfazer em seguida.'
            : hasSession
              ? `${countText} ${
                  count === 1 ? 'deste navegador será removida' : 'deste navegador serão removidas'
                }, junto com a tela gerada e o prompt. Você pode desfazer em seguida.`
              : `${countText} ${
                  count === 1 ? 'deste navegador será removida' : 'deste navegador serão removidas'
                }. Você pode desfazer em seguida.`
        }
        confirmLabel={clearIsSessionOnly ? 'Encerrar sessão' : 'Limpar dados'}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </section>
  );
}
