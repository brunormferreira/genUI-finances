import type { TransactionAccount, TransactionType } from './finance/schema';
import type { AccountType, ExpensePeriod } from './ui-schema';

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const percentFormatter = new Intl.NumberFormat('pt-BR', {
  maximumFractionDigits: 1,
});

const shortDateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
});

const MONTH_SHORT = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
];

export function formatBRL(value: number): string {
  return brlFormatter.format(value);
}

export function formatPercent(value: number): string {
  return `${percentFormatter.format(Math.abs(value))}%`;
}

export function formatShortDate(isoDate: string): string {
  // Fixa o meio-dia para evitar deslocamento de fuso em datas sem hora.
  return shortDateFormatter.format(new Date(`${isoDate}T12:00:00`));
}

/** "2026-12" -> "dez/26" */
export function formatMonthLabel(monthKey: string): string {
  const [yearStr, monthStr] = monthKey.split('-');
  const monthIndex = Number(monthStr) - 1;
  const label = MONTH_SHORT[monthIndex] ?? monthStr;
  return `${label}/${(yearStr ?? '').slice(-2)}`;
}

export function formatCategoryLabel(raw: string): string {
  return raw
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  corrente: 'Conta corrente',
  investimentos: 'Investimentos',
  todas: 'Todas as contas',
};

export const TRANSACTION_ACCOUNT_LABELS: Record<TransactionAccount, string> = {
  corrente: 'Conta corrente',
  investimentos: 'Investimentos',
};

export const TRANSACTION_TYPE_LABELS: Record<TransactionType, string> = {
  income: 'Receita',
  expense: 'Despesa',
};

export const PERIOD_LABELS: Record<ExpensePeriod, string> = {
  current_month: 'Mês mais recente',
  last_3_months: 'Últimos 3 meses',
};
