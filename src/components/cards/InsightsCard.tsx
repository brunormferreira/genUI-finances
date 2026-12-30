import { Card, CardEmpty } from '@/components/ui/Card';
import { getInsights, type InsightTone } from '@/lib/finance/insights';
import type { Transaction } from '@/lib/finance/schema';
import type { InsightEmphasis, InsightsCardProps } from '@/lib/ui-schema';

const TONE_DOT: Record<InsightTone, string> = {
  positive: 'bg-emerald-400',
  negative: 'bg-red-400',
  neutral: 'bg-zinc-500',
};

const EMPHASIS_LABELS: Record<InsightEmphasis, string> = {
  overview: 'Visão geral',
  spending: 'Gastos',
  savings: 'Economia',
};

type Props = InsightsCardProps & {
  transactions: Transaction[];
};

export function InsightsCard({ emphasis, transactions }: Props) {
  const insights = getInsights(transactions, emphasis);

  return (
    <Card title="Insights" meta={EMPHASIS_LABELS[emphasis]}>
      {insights.length === 0 ? (
        <CardEmpty>
          Sem dados suficientes para gerar insights. Cadastre ou importe suas
          transações.
        </CardEmpty>
      ) : (
        <ul className="space-y-2 text-sm text-zinc-200">
          {insights.map((insight) => (
            <li key={insight.id} className="flex gap-2">
              <span
                className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${TONE_DOT[insight.tone]}`}
              />
              <span>{insight.text}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
