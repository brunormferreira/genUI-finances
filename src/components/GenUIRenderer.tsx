'use client';

import { BalanceCard } from '@/components/cards/BalanceCard';
import { CashFlowCard } from '@/components/cards/CashFlowCard';
import { CategoryBreakdown } from '@/components/cards/CategoryBreakdown';
import { InsightsCard } from '@/components/cards/InsightsCard';
import { MonthlyExpensesChart } from '@/components/cards/MonthlyExpensesChart';
import { MonthlyTrendChart } from '@/components/cards/MonthlyTrendChart';
import { RecentTransactions } from '@/components/cards/RecentTransactions';
import { SparklesIcon } from '@/components/ui/Icons';
import type { Transaction } from '@/lib/finance/schema';
import type { GenUIScreen, UIElement } from '@/lib/ui-schema';

function renderElement(
  item: UIElement,
  key: number,
  transactions: Transaction[],
) {
  switch (item.component) {
    case 'BalanceCard':
      return <BalanceCard key={key} {...item.props} transactions={transactions} />;
    case 'MonthlyExpensesChart':
      return (
        <MonthlyExpensesChart
          key={key}
          {...item.props}
          transactions={transactions}
        />
      );
    case 'RecentTransactions':
      return (
        <RecentTransactions
          key={key}
          {...item.props}
          transactions={transactions}
        />
      );
    case 'CategoryBreakdown':
      return (
        <CategoryBreakdown
          key={key}
          {...item.props}
          transactions={transactions}
        />
      );
    case 'CashFlowCard':
      return (
        <CashFlowCard key={key} {...item.props} transactions={transactions} />
      );
    case 'MonthlyTrendChart':
      return (
        <MonthlyTrendChart
          key={key}
          {...item.props}
          transactions={transactions}
        />
      );
    case 'InsightsCard':
      return (
        <InsightsCard key={key} {...item.props} transactions={transactions} />
      );
    default: {
      // Garante em tempo de compilação que todo componente do contrato
      // tem um caso de renderização correspondente.
      const exhaustiveCheck: never = item;
      return exhaustiveCheck;
    }
  }
}

export function GenUIRenderer({
  screen,
  transactions,
}: {
  screen: GenUIScreen;
  transactions: Transaction[];
}) {
  const gridClass =
    screen.layout === 'grid-2-cols' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1';

  return (
    <div className="mt-4 space-y-3">
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
          <SparklesIcon className="h-3.5 w-3.5" />
        </span>
        <p className="text-sm leading-relaxed text-zinc-300">
          {screen.assistantMessage}
        </p>
      </div>
      <div className={`grid gap-3 ${gridClass}`}>
        {screen.elements.map((item, index) =>
          renderElement(item, index, transactions),
        )}
      </div>
    </div>
  );
}
