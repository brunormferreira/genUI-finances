import { Card, CardEmpty } from '@/components/ui/Card';
import { getCategoryBreakdown } from '@/lib/finance/analytics';
import type { Transaction } from '@/lib/finance/schema';
import {
  PERIOD_LABELS,
  formatBRL,
  formatCategoryLabel,
  formatPercent,
} from '@/lib/format';
import type { CategoryBreakdownProps } from '@/lib/ui-schema';

type Props = CategoryBreakdownProps & {
  transactions: Transaction[];
};

export function CategoryBreakdown({ period, limit, transactions }: Props) {
  const { rows, categoryCount, hasData } = getCategoryBreakdown(
    transactions,
    period,
    limit,
  );
  const periodLabel = PERIOD_LABELS[period];
  const hiddenCount = Math.max(0, categoryCount - rows.length);

  return (
    <Card
      title={`Despesas por categoria · ${periodLabel}`}
      meta={
        hasData
          ? `${rows.length} de ${categoryCount} categoria${categoryCount === 1 ? '' : 's'}`
          : undefined
      }
    >
      {!hasData ? (
        <CardEmpty>
          Nenhuma despesa registrada no período. Cadastre ou importe seus dados
          para ver o ranking.
        </CardEmpty>
      ) : (
        <>
          <ul className="space-y-2.5 text-sm">
            {rows.map((row) => (
              <li key={row.category}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="truncate text-zinc-100">
                    {formatCategoryLabel(row.category)}
                  </span>
                  <span className="shrink-0 tabular-nums text-zinc-200">
                    {formatBRL(row.amount)}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <div className="h-1.5 flex-1 rounded-full bg-zinc-800">
                    <div
                      className="h-1.5 rounded-full bg-emerald-500"
                      style={{ width: `${Math.max(2, Math.round(row.sharePct))}%` }}
                    />
                  </div>
                  <span className="w-10 text-right text-[11px] tabular-nums text-zinc-400">
                    {formatPercent(row.sharePct)}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-zinc-500">
                  {row.count} {row.count === 1 ? 'lançamento' : 'lançamentos'} ·
                  média {formatBRL(row.average)}
                </p>
              </li>
            ))}
          </ul>
          {hiddenCount > 0 && (
            <p className="mt-2 text-[11px] text-zinc-500">
              + {hiddenCount} categoria{hiddenCount === 1 ? '' : 's'} fora do top{' '}
              {rows.length}.
            </p>
          )}
        </>
      )}
    </Card>
  );
}
