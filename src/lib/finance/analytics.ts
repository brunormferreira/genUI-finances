import {
  MAX_TRANSACTION_LIMIT,
  type AccountType,
  type ExpensePeriod,
} from '@/lib/ui-schema';
import { normalizeText } from './parse';
import {
  EMPTY_DATA_CONTEXT,
  TRANSACTION_ACCOUNTS,
  type DataContext,
  type Transaction,
  type TransactionAccount,
} from './schema';

export type ExpenseSlice = {
  category: string;
  amount: number;
};

export type BalanceSummary = {
  amount: number;
  income: number;
  expense: number;
  trendPct: number | null;
  hasData: boolean;
};

export type CashFlowSummary = {
  income: number;
  expense: number;
  net: number;
  savingsRatePct: number | null;
  transactionCount: number;
  hasData: boolean;
};

export type CategoryBreakdownRow = {
  category: string;
  amount: number;
  sharePct: number;
  count: number;
  average: number;
};

export type CategoryBreakdown = {
  rows: CategoryBreakdownRow[];
  total: number;
  categoryCount: number;
  hasData: boolean;
};

export type MonthlyFlowPoint = {
  month: string;
  income: number;
  expense: number;
};

export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function getMonthKey(isoDate: string): string {
  return isoDate.slice(0, 7);
}

export function addMonths(monthKey: string, delta: number): string {
  const [yearStr, monthStr] = monthKey.split('-');
  const date = new Date(
    Date.UTC(Number(yearStr), Number(monthStr) - 1 + delta, 1),
  );
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

export function sortTransactions(transactions: Transaction[]): Transaction[] {
  return [...transactions].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.id.localeCompare(a.id);
  });
}

/** Mês mais recente presente nos dados (âncora dos períodos relativos). */
export function getAnchorMonth(transactions: Transaction[]): string | null {
  let anchor: string | null = null;
  for (const transaction of transactions) {
    const month = getMonthKey(transaction.date);
    if (anchor === null || month > anchor) anchor = month;
  }
  return anchor;
}

export function getPeriodMonths(
  anchorMonth: string,
  period: ExpensePeriod,
): string[] {
  return period === 'current_month'
    ? [anchorMonth]
    : [addMonths(anchorMonth, -2), addMonths(anchorMonth, -1), anchorMonth];
}

function filterByAccount(
  transactions: Transaction[],
  accountType: AccountType,
): Transaction[] {
  return accountType === 'todas'
    ? transactions
    : transactions.filter((tx) => tx.account === accountType);
}

function sumByType(transactions: Transaction[]): { income: number; expense: number } {
  let income = 0;
  let expense = 0;

  for (const transaction of transactions) {
    if (transaction.type === 'income') income += transaction.amount;
    else expense += transaction.amount;
  }

  return { income: round2(income), expense: round2(expense) };
}

export function getBalance(
  transactions: Transaction[],
  accountType: AccountType,
): BalanceSummary {
  const scoped = filterByAccount(transactions, accountType);
  const { income, expense } = sumByType(scoped);
  const amount = round2(income - expense);
  const hasData = scoped.length > 0;

  let trendPct: number | null = null;
  const anchorMonth = getAnchorMonth(scoped);

  if (anchorMonth) {
    const previousMonth = addMonths(anchorMonth, -1);
    const currentTxs = scoped.filter(
      (tx) => getMonthKey(tx.date) === anchorMonth,
    );
    const previousTxs = scoped.filter(
      (tx) => getMonthKey(tx.date) === previousMonth,
    );

    if (previousTxs.length > 0) {
      const currentNet = sumByType(currentTxs).income - sumByType(currentTxs).expense;
      const previousNet =
        sumByType(previousTxs).income - sumByType(previousTxs).expense;

      if (previousNet !== 0) {
        trendPct = round2(((currentNet - previousNet) / Math.abs(previousNet)) * 100);
      }
    }
  }

  return { amount, income, expense, trendPct, hasData };
}

export function getExpenses(
  transactions: Transaction[],
  period: ExpensePeriod,
): { data: ExpenseSlice[]; total: number; hasData: boolean } {
  const anchorMonth = getAnchorMonth(transactions);

  if (!anchorMonth) {
    return { data: [], total: 0, hasData: false };
  }

  const monthSet = new Set(getPeriodMonths(anchorMonth, period));

  // Agrupa por categoria normalizada (ignora acento/maiúscula), mantendo o
  // rótulo original da primeira ocorrência.
  const totals = new Map<string, ExpenseSlice>();

  for (const transaction of transactions) {
    if (transaction.type !== 'expense') continue;
    if (!monthSet.has(getMonthKey(transaction.date))) continue;

    const key = normalizeText(transaction.category);
    const existing = totals.get(key);

    if (existing) {
      existing.amount += transaction.amount;
    } else {
      totals.set(key, { category: transaction.category, amount: transaction.amount });
    }
  }

  const data = [...totals.values()]
    .map((slice) => ({ ...slice, amount: round2(slice.amount) }))
    .sort((a, b) => b.amount - a.amount);
  const total = round2(data.reduce((sum, slice) => sum + slice.amount, 0));

  return { data, total, hasData: data.length > 0 };
}

export function getTransactions(
  transactions: Transaction[],
  params: { limit: number; categoryFilter?: string | null },
): Transaction[] {
  const safeLimit = Math.min(
    Math.max(Math.trunc(params.limit) || 1, 1),
    MAX_TRANSACTION_LIMIT,
  );
  const filter = params.categoryFilter?.trim();

  let result = transactions;

  if (filter) {
    const normalizedFilter = normalizeText(filter);
    result = result.filter((transaction) =>
      normalizeText(transaction.category).includes(normalizedFilter),
    );
  }

  return sortTransactions(result).slice(0, safeLimit);
}

export function getCashFlow(
  transactions: Transaction[],
  period: ExpensePeriod,
): CashFlowSummary {
  const anchorMonth = getAnchorMonth(transactions);

  if (!anchorMonth) {
    return {
      income: 0,
      expense: 0,
      net: 0,
      savingsRatePct: null,
      transactionCount: 0,
      hasData: false,
    };
  }

  const monthSet = new Set(getPeriodMonths(anchorMonth, period));
  const scoped = transactions.filter((tx) => monthSet.has(getMonthKey(tx.date)));
  const { income, expense } = sumByType(scoped);
  const net = round2(income - expense);

  return {
    income,
    expense,
    net,
    savingsRatePct: income > 0 ? round2((net / income) * 100) : null,
    transactionCount: scoped.length,
    hasData: scoped.length > 0,
  };
}

export function getCategoryBreakdown(
  transactions: Transaction[],
  period: ExpensePeriod,
  limit = 5,
): CategoryBreakdown {
  const anchorMonth = getAnchorMonth(transactions);

  if (!anchorMonth) {
    return { rows: [], total: 0, categoryCount: 0, hasData: false };
  }

  const safeLimit = Math.min(Math.max(Math.trunc(limit) || 1, 1), 10);
  const monthSet = new Set(getPeriodMonths(anchorMonth, period));

  const totals = new Map<
    string,
    { category: string; amount: number; count: number }
  >();

  for (const transaction of transactions) {
    if (transaction.type !== 'expense') continue;
    if (!monthSet.has(getMonthKey(transaction.date))) continue;

    const key = normalizeText(transaction.category);
    const existing = totals.get(key);

    if (existing) {
      existing.amount += transaction.amount;
      existing.count += 1;
    } else {
      totals.set(key, {
        category: transaction.category,
        amount: transaction.amount,
        count: 1,
      });
    }
  }

  const all = [...totals.values()].sort((a, b) => b.amount - a.amount);
  const total = round2(all.reduce((sum, item) => sum + item.amount, 0));

  const rows: CategoryBreakdownRow[] = all.slice(0, safeLimit).map((item) => {
    const amount = round2(item.amount);
    return {
      category: item.category,
      amount,
      sharePct: total > 0 ? round2((amount / total) * 100) : 0,
      count: item.count,
      average: round2(amount / item.count),
    };
  });

  return {
    rows,
    total,
    categoryCount: all.length,
    hasData: rows.length > 0,
  };
}

export function getMonthlyFlow(
  transactions: Transaction[],
  months: number,
): { points: MonthlyFlowPoint[]; hasData: boolean } {
  const anchorMonth = getAnchorMonth(transactions);

  if (!anchorMonth) {
    return { points: [], hasData: false };
  }

  const safeMonths = Math.min(Math.max(Math.trunc(months) || 1, 1), 12);
  const monthKeys = Array.from({ length: safeMonths }, (_, index) =>
    addMonths(anchorMonth, -(safeMonths - 1 - index)),
  );
  const buckets = new Map<string, MonthlyFlowPoint>(
    monthKeys.map((month) => [month, { month, income: 0, expense: 0 }]),
  );

  let hasData = false;

  for (const transaction of transactions) {
    const bucket = buckets.get(getMonthKey(transaction.date));
    if (!bucket) continue;

    hasData = true;
    if (transaction.type === 'income') bucket.income += transaction.amount;
    else bucket.expense += transaction.amount;
  }

  const points = monthKeys.map((key) => {
    const bucket = buckets.get(key)!;
    return {
      month: key,
      income: round2(bucket.income),
      expense: round2(bucket.expense),
    };
  });

  return { points, hasData };
}

export function getDataContext(transactions: Transaction[]): DataContext {
  if (transactions.length === 0) {
    return EMPTY_DATA_CONTEXT;
  }

  const categoriesByKey = new Map<string, string>();
  const accounts = new Set<TransactionAccount>();
  let minDate = transactions[0]!.date;
  let maxDate = transactions[0]!.date;

  for (const transaction of transactions) {
    const key = normalizeText(transaction.category);
    if (!categoriesByKey.has(key)) categoriesByKey.set(key, transaction.category);
    accounts.add(transaction.account);

    if (transaction.date < minDate) minDate = transaction.date;
    if (transaction.date > maxDate) maxDate = transaction.date;
  }

  return {
    totalTransacoes: transactions.length,
    categorias: [...categoriesByKey.values()]
      .sort((a, b) => a.localeCompare(b, 'pt-BR'))
      .slice(0, 30),
    contasComDados: TRANSACTION_ACCOUNTS.filter((account) => accounts.has(account)),
    periodo: { de: minDate, ate: maxDate },
  };
}
