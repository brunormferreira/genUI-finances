import { Card, CardEmpty } from '@/components/ui/Card';
import { getTransactions } from '@/lib/finance/analytics';
import type { Transaction } from '@/lib/finance/schema';
import {
  formatBRL,
  formatCategoryLabel,
  formatShortDate,
} from '@/lib/format';
import type { RecentTransactionsProps } from '@/lib/ui-schema';

type Props = RecentTransactionsProps & {
  transactions: Transaction[];
};

export function RecentTransactions({
  limit,
  categoryFilter,
  transactions,
}: Props) {
  const visible = getTransactions(transactions, { limit, categoryFilter });
  const filterLabel = categoryFilter?.trim();
  const hasAnyTransactions = transactions.length > 0;

  const title = `Últimas ${visible.length} transações${
    filterLabel ? ` · ${formatCategoryLabel(filterLabel)}` : ''
  }`;

  return (
    <Card title={title}>
      {visible.length === 0 ? (
        <CardEmpty>
          {hasAnyTransactions
            ? `Nenhuma transação encontrada para “${formatCategoryLabel(filterLabel ?? '')}”.`
            : 'Nenhuma transação cadastrada ainda. Adicione ou importe seus dados para começar.'}
        </CardEmpty>
      ) : (
        <ul className="space-y-2 text-sm text-zinc-200">
          {visible.map((transaction) => (
            <li
              key={transaction.id}
              className="flex items-baseline justify-between gap-3"
            >
              <span className="min-w-0">
                <span className="block truncate">{transaction.description}</span>
                <span className="text-xs text-zinc-500">
                  {formatCategoryLabel(transaction.category)} ·{' '}
                  {formatShortDate(transaction.date)}
                </span>
              </span>
              <span
                className={`shrink-0 tabular-nums ${
                  transaction.type === 'income'
                    ? 'text-emerald-400'
                    : 'text-zinc-200'
                }`}
              >
                {transaction.type === 'income' ? '+' : '−'}{' '}
                {formatBRL(transaction.amount)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
