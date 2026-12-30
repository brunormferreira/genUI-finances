import { Card, CardEmpty } from '@/components/ui/Card';
import { getCashFlow } from '@/lib/finance/analytics';
import type { Transaction } from '@/lib/finance/schema';
import { PERIOD_LABELS, formatBRL, formatPercent } from '@/lib/format';
import type { CashFlowCardProps } from '@/lib/ui-schema';

type Props = CashFlowCardProps & {
  transactions: Transaction[];
};

export function CashFlowCard({ period, transactions }: Props) {
  const flow = getCashFlow(transactions, period);
  const periodLabel = PERIOD_LABELS[period];
  const netPositive = flow.net >= 0;
  const expenseRatio =
    flow.income > 0 ? Math.min(100, Math.max(0, (flow.expense / flow.income) * 100)) : 100;

  return (
    <Card
      title={`Fluxo de caixa · ${periodLabel}`}
      meta={
        flow.hasData
          ? `${flow.transactionCount} lançamento${flow.transactionCount === 1 ? '' : 's'}`
          : undefined
      }
    >
      {!flow.hasData ? (
        <CardEmpty>
          Sem movimentações no período. Cadastre ou importe suas transações para
          ver receitas, despesas e resultado.
        </CardEmpty>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-zinc-500">
                Receitas
              </span>
              <p className="text-sm font-semibold tabular-nums text-emerald-400">
                {formatBRL(flow.income)}
              </p>
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider text-zinc-500">
                Despesas
              </span>
              <p className="text-sm font-semibold tabular-nums text-red-300">
                {formatBRL(flow.expense)}
              </p>
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider text-zinc-500">
                Resultado
              </span>
              <p
                className={`text-sm font-semibold tabular-nums ${
                  netPositive ? 'text-emerald-400' : 'text-red-300'
                }`}
              >
                {formatBRL(flow.net)}
              </p>
            </div>
          </div>

          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-1.5 rounded-full bg-red-400/80"
              style={{ width: `${expenseRatio}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-zinc-400">
            {flow.savingsRatePct === null
              ? 'Sem receitas no período para calcular a taxa de poupança.'
              : flow.savingsRatePct >= 0
                ? `Você poupou ${formatPercent(flow.savingsRatePct)} da renda no período.`
                : `As despesas superaram as receitas em ${formatPercent(flow.savingsRatePct)} da renda.`}
          </p>
        </>
      )}
    </Card>
  );
}
