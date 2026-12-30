'use client';

import { sortTransactions } from '@/lib/finance/analytics';
import type { Transaction } from '@/lib/finance/schema';
import { removeTransaction } from '@/lib/finance/store';
import {
  TRANSACTION_ACCOUNT_LABELS,
  formatBRL,
  formatCategoryLabel,
  formatShortDate,
} from '@/lib/format';

export function TransactionList({ transactions }: { transactions: Transaction[] }) {
  const sorted = sortTransactions(transactions);

  return (
    <div className="mt-4">
      <h3 className="text-sm font-semibold text-zinc-200">
        Transações cadastradas{' '}
        <span className="font-normal text-zinc-500">({sorted.length})</span>
      </h3>

      {sorted.length === 0 ? (
        <p className="mt-2 text-sm text-zinc-500">
          Nenhuma transação ainda. Use o formulário acima, importe um CSV ou
          carregue os dados de exemplo.
        </p>
      ) : (
        <ul className="mt-3 max-h-72 space-y-1.5 overflow-y-auto pr-1">
          {sorted.map((transaction) => (
            <li
              key={transaction.id}
              className="flex items-baseline justify-between gap-3 rounded-lg border border-zinc-800/80 bg-zinc-950/50 px-3 py-2 text-sm"
            >
              <span className="min-w-0">
                <span className="block truncate text-zinc-100">
                  {transaction.description}
                </span>
                <span className="block text-[11px] leading-relaxed text-zinc-500">
                  {formatShortDate(transaction.date)} ·{' '}
                  {formatCategoryLabel(transaction.category)} ·{' '}
                  {TRANSACTION_ACCOUNT_LABELS[transaction.account]}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1.5">
                <span
                  className={`text-xs tabular-nums ${
                    transaction.type === 'income'
                      ? 'text-emerald-400'
                      : 'text-zinc-200'
                  }`}
                >
                  {transaction.type === 'income' ? '+' : '−'}{' '}
                  {formatBRL(transaction.amount)}
                </span>
                <button
                  type="button"
                  onClick={() => removeTransaction(transaction.id)}
                  aria-label={`Remover transação ${transaction.description}`}
                  title="Remover transação"
                  className="rounded px-1.5 py-0.5 text-xs text-zinc-500 transition hover:bg-red-950/60 hover:text-red-300"
                >
                  ✕
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
