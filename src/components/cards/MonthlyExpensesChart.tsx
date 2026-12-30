import { Card, CardEmpty } from '@/components/ui/Card';
import { getExpenses, type ExpenseSlice } from '@/lib/finance/analytics';
import type { Transaction } from '@/lib/finance/schema';
import { PERIOD_LABELS, formatBRL, formatCategoryLabel } from '@/lib/format';
import type { MonthlyExpensesChartProps } from '@/lib/ui-schema';

const PIE_COLORS = ['#34d399', '#60a5fa', '#fbbf24', '#f472b6', '#a78bfa', '#f87171'];

type Props = MonthlyExpensesChartProps & {
  transactions: Transaction[];
};

function buildPieGradient(data: ExpenseSlice[]): string {
  const total = data.reduce((sum, item) => sum + item.amount, 0) || 1;
  let cursor = 0;

  const stops = data.map((item, index) => {
    const start = (cursor / total) * 100;
    cursor += item.amount;
    const end = (cursor / total) * 100;
    const color = PIE_COLORS[index % PIE_COLORS.length];
    return `${color} ${start}% ${end}%`;
  });

  return `conic-gradient(${stops.join(', ')})`;
}

export function MonthlyExpensesChart({
  chartType,
  period,
  transactions,
}: Props) {
  const { data, total, hasData } = getExpenses(transactions, period);
  const max = Math.max(...data.map((item) => item.amount), 1);
  const periodLabel = PERIOD_LABELS[period];

  return (
    <Card
      title={`Gastos · ${periodLabel}`}
      meta={hasData ? `Total ${formatBRL(total)}` : undefined}
    >
      {!hasData ? (
        <CardEmpty>
          Nenhuma despesa registrada no período. Cadastre ou importe seus dados
          para ver o gráfico.
        </CardEmpty>
      ) : chartType === 'pie' ? (
        <div className="flex items-center gap-4">
          <div
            role="img"
            aria-label={`Gráfico de pizza dos gastos de ${periodLabel.toLowerCase()}`}
            className="h-28 w-28 shrink-0 rounded-full"
            style={{ background: buildPieGradient(data) }}
          />
          <ul className="min-w-0 flex-1 space-y-1.5 text-sm text-zinc-200">
            {data.map((item, index) => (
              <li
                key={item.category}
                className="flex items-center justify-between gap-3"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor: PIE_COLORS[index % PIE_COLORS.length],
                    }}
                  />
                  <span className="truncate">
                    {formatCategoryLabel(item.category)}
                  </span>
                </span>
                <span className="shrink-0 tabular-nums text-zinc-300">
                  {formatBRL(item.amount)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <ul className="space-y-3 text-sm text-zinc-200">
          {data.map((item) => (
            <li key={item.category}>
              <div className="flex justify-between gap-3">
                <span>{formatCategoryLabel(item.category)}</span>
                <span className="tabular-nums text-zinc-300">
                  {formatBRL(item.amount)}
                </span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-zinc-800">
                <div
                  className="h-2 rounded-full bg-emerald-500"
                  style={{ width: `${Math.round((item.amount / max) * 100)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
