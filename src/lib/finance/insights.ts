import { formatBRL, formatCategoryLabel, formatPercent } from '@/lib/format';
import type { InsightEmphasis } from '@/lib/ui-schema';
import {
  addMonths,
  getAnchorMonth,
  getBalance,
  getExpenses,
  getMonthKey,
  round2,
} from './analytics';
import type { Transaction } from './schema';

export type InsightTone = 'positive' | 'negative' | 'neutral';

export type Insight = {
  id: string;
  text: string;
  tone: InsightTone;
};

function sum(transactions: Transaction[], type: Transaction['type']): number {
  return round2(
    transactions
      .filter((transaction) => transaction.type === type)
      .reduce((total, transaction) => total + transaction.amount, 0),
  );
}

/**
 * Gera destaques determinísticos em código (a IA só escolhe exibir o card).
 * Todos os cálculos acontecem localmente, sem enviar valores para a Groq.
 */
export function getInsights(
  transactions: Transaction[],
  emphasis: InsightEmphasis = 'overview',
): Insight[] {
  if (transactions.length === 0) return [];

  const anchorMonth = getAnchorMonth(transactions);
  if (!anchorMonth) return [];

  const previousMonth = addMonths(anchorMonth, -1);
  const anchorTxs = transactions.filter(
    (transaction) => getMonthKey(transaction.date) === anchorMonth,
  );
  const previousTxs = transactions.filter(
    (transaction) => getMonthKey(transaction.date) === previousMonth,
  );

  const insights = new Map<string, Insight>();

  // 1. Taxa de poupança do mês mais recente
  const anchorIncome = sum(anchorTxs, 'income');
  const anchorExpense = sum(anchorTxs, 'expense');

  if (anchorIncome > 0 || anchorExpense > 0) {
    if (anchorIncome > 0) {
      const rate = round2(((anchorIncome - anchorExpense) / anchorIncome) * 100);
      insights.set('savings', {
        id: 'savings',
        tone: rate >= 20 ? 'positive' : rate >= 0 ? 'neutral' : 'negative',
        text:
          rate >= 0
            ? `No mês mais recente você poupou ${formatPercent(rate)} da sua renda.`
            : `No mês mais recente as despesas superaram as receitas em ${formatBRL(anchorExpense - anchorIncome)}.`,
      });
    } else {
      insights.set('savings', {
        id: 'savings',
        tone: 'negative',
        text: `O mês mais recente teve ${formatBRL(anchorExpense)} em despesas e nenhuma receita registrada.`,
      });
    }
  }

  // 2. Variação de gastos vs. mês anterior
  const previousExpense = sum(previousTxs, 'expense');
  if (previousExpense > 0 && anchorExpense > 0) {
    const changePct = round2(((anchorExpense - previousExpense) / previousExpense) * 100);
    if (Math.abs(changePct) < 0.5) {
      insights.set('spending-change', {
        id: 'spending-change',
        tone: 'neutral',
        text: 'Os gastos do mês mais recente ficaram estáveis em relação ao mês anterior.',
      });
    } else if (changePct > 0) {
      insights.set('spending-change', {
        id: 'spending-change',
        tone: 'negative',
        text: `Os gastos do mês mais recente subiram ${formatPercent(changePct)} em relação ao mês anterior.`,
      });
    } else {
      insights.set('spending-change', {
        id: 'spending-change',
        tone: 'positive',
        text: `Os gastos do mês mais recente caíram ${formatPercent(changePct)} em relação ao mês anterior.`,
      });
    }
  }

  // 3. Maior categoria de despesa dos últimos 3 meses
  const expenses = getExpenses(transactions, 'last_3_months');
  const top = expenses.data[0];
  if (top && expenses.total > 0) {
    const share = round2((top.amount / expenses.total) * 100);
    insights.set('top-category', {
      id: 'top-category',
      tone: 'neutral',
      text: `Maior despesa dos últimos 3 meses: ${formatCategoryLabel(top.category)} com ${formatBRL(top.amount)} (${formatPercent(share)} do total).`,
    });
  }

  // 4. Maior gasto único dos últimos 3 meses
  const threeMonthsAgo = addMonths(anchorMonth, -2);
  const recentExpenses = transactions.filter(
    (transaction) =>
      transaction.type === 'expense' &&
      getMonthKey(transaction.date) >= threeMonthsAgo &&
      getMonthKey(transaction.date) <= anchorMonth,
  );
  const biggest = recentExpenses.reduce<Transaction | null>(
    (current, transaction) =>
      current === null || transaction.amount > current.amount ? transaction : current,
    null,
  );
  if (biggest) {
    insights.set('biggest-expense', {
      id: 'biggest-expense',
      tone: 'neutral',
      text: `Maior gasto único dos últimos 3 meses: ${biggest.description} (${formatBRL(biggest.amount)}) em ${formatCategoryLabel(biggest.category)}.`,
    });
  }

  // 5. Saldo consolidado
  const balance = getBalance(transactions, 'todas');
  if (balance.hasData) {
    insights.set('balance', {
      id: 'balance',
      tone: balance.amount >= 0 ? 'positive' : 'negative',
      text: `Seu saldo consolidado atual é ${formatBRL(balance.amount)}.`,
    });
  }

  const orderByEmphasis: Record<InsightEmphasis, string[]> = {
    overview: ['savings', 'spending-change', 'top-category', 'balance'],
    spending: ['spending-change', 'top-category', 'biggest-expense', 'savings'],
    savings: ['savings', 'balance', 'spending-change', 'top-category'],
  };

  return orderByEmphasis[emphasis]
    .map((id) => insights.get(id))
    .filter((insight): insight is Insight => insight !== undefined)
    .slice(0, 4);
}
