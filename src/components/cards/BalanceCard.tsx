import { Card, CardEmpty } from '@/components/ui/Card';
import { getBalance } from '@/lib/finance/analytics';
import type { Transaction } from '@/lib/finance/schema';
import { ACCOUNT_TYPE_LABELS, formatBRL, formatPercent } from '@/lib/format';
import type { BalanceCardProps } from '@/lib/ui-schema';

type Props = BalanceCardProps & {
  transactions: Transaction[];
};

export function BalanceCard({ showTrend, accountType, transactions }: Props) {
  const balance = getBalance(transactions, accountType);
  const trend = balance.trendPct;
  const showTrendRow = showTrend && trend !== null;

  return (
    <Card title={`Saldo · ${ACCOUNT_TYPE_LABELS[accountType]}`}>
      {balance.hasData ? (
        <>
          <p
            className={`text-2xl font-bold tabular-nums ${
              balance.amount >= 0 ? 'text-emerald-400' : 'text-red-300'
            }`}
          >
            {formatBRL(balance.amount)}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Entradas {formatBRL(balance.income)} · Saídas{' '}
            {formatBRL(balance.expense)}
          </p>
          {showTrendRow && trend !== null && (
            <span
              className={`mt-1 inline-block text-xs ${
                trend >= 0 ? 'text-emerald-500' : 'text-red-400'
              }`}
            >
              {trend >= 0 ? '▲' : '▼'} {formatPercent(trend)} vs. mês anterior
            </span>
          )}
        </>
      ) : (
        <CardEmpty>
          Sem transações para esta conta. Cadastre ou importe seus dados para
          ver o saldo.
        </CardEmpty>
      )}
    </Card>
  );
}
