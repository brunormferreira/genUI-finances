import { Card, CardEmpty } from '@/components/ui/Card';
import { getMonthlyFlow } from '@/lib/finance/analytics';
import type { Transaction } from '@/lib/finance/schema';
import { formatBRL, formatMonthLabel } from '@/lib/format';
import type { MonthlyTrendChartProps } from '@/lib/ui-schema';

type Props = MonthlyTrendChartProps & {
  transactions: Transaction[];
};

function Legend() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="inline-flex items-center gap-1">
        <span className="h-2 w-2 rounded-sm bg-emerald-500" />
        Receitas
      </span>
      <span className="inline-flex items-center gap-1">
        <span className="h-2 w-2 rounded-sm bg-zinc-500" />
        Despesas
      </span>
    </span>
  );
}

export function MonthlyTrendChart({ months, transactions }: Props) {
  const { points, hasData } = getMonthlyFlow(transactions, months);
  const max = Math.max(
    ...points.flatMap((point) => [point.income, point.expense]),
    1,
  );

  return (
    <Card
      title={`Evolução mensal · últimos ${months} meses`}
      meta={hasData ? <Legend /> : undefined}
    >
      {!hasData ? (
        <CardEmpty>
          Sem dados no período para mostrar a evolução. Cadastre ou importe suas
          transações.
        </CardEmpty>
      ) : (
        <div className="flex items-end gap-1.5">
          {points.map((point) => (
            <div
              key={point.month}
              className="flex min-w-0 flex-1 flex-col items-center gap-1"
            >
              <div className="flex h-28 w-full items-end justify-center gap-0.5">
                <div
                  className="w-2 rounded-t bg-emerald-500"
                  style={{ height: `${(point.income / max) * 100}%` }}
                  title={`Receitas ${formatMonthLabel(point.month)}: ${formatBRL(point.income)}`}
                />
                <div
                  className="w-2 rounded-t bg-zinc-500"
                  style={{ height: `${(point.expense / max) * 100}%` }}
                  title={`Despesas ${formatMonthLabel(point.month)}: ${formatBRL(point.expense)}`}
                />
              </div>
              <span className="text-[10px] text-zinc-500">
                {formatMonthLabel(point.month)}
              </span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
