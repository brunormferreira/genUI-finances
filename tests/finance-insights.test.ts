import { describe, expect, it } from 'vitest';
import { getInsights } from '@/lib/finance/insights';
import type { Transaction } from '@/lib/finance/schema';
import { formatBRL, formatPercent } from '@/lib/format';
import { FIXTURE_TRANSACTIONS } from './fixtures';

function ids(transactions: Transaction[], emphasis?: Parameters<typeof getInsights>[1]) {
  return getInsights(transactions, emphasis).map((insight) => insight.id);
}

describe('getInsights', () => {
  it('retorna vazio sem transações', () => {
    expect(getInsights([])).toEqual([]);
  });

  it('gera destaques com textos formatados para a visão geral', () => {
    const insights = getInsights(FIXTURE_TRANSACTIONS, 'overview');
    const byId = new Map(insights.map((insight) => [insight.id, insight]));

    expect(byId.get('savings')).toEqual({
      id: 'savings',
      tone: 'positive',
      text: `No mês mais recente você poupou ${formatPercent(71.15)} da sua renda.`,
    });
    expect(byId.get('spending-change')).toEqual({
      id: 'spending-change',
      tone: 'negative',
      text: `Os gastos do mês mais recente subiram ${formatPercent(87.5)} em relação ao mês anterior.`,
    });
    expect(byId.get('top-category')).toEqual({
      id: 'top-category',
      tone: 'neutral',
      text: `Maior despesa dos últimos 3 meses: Alimentação com ${formatBRL(2300)} (${formatPercent(60.53)} do total).`,
    });
    expect(byId.get('balance')).toEqual({
      id: 'balance',
      tone: 'positive',
      text: `Seu saldo consolidado atual é ${formatBRL(5400)}.`,
    });
  });

  it('respeita o foco (emphasis) e o limite de 4 destaques', () => {
    expect(ids(FIXTURE_TRANSACTIONS, 'overview')).toEqual([
      'savings',
      'spending-change',
      'top-category',
      'balance',
    ]);
    expect(ids(FIXTURE_TRANSACTIONS, 'spending')).toEqual([
      'spending-change',
      'top-category',
      'biggest-expense',
      'savings',
    ]);
    expect(ids(FIXTURE_TRANSACTIONS, 'savings')).toEqual([
      'savings',
      'balance',
      'spending-change',
      'top-category',
    ]);
  });

  it('destaca o maior gasto único no foco de gastos', () => {
    const insights = getInsights(FIXTURE_TRANSACTIONS, 'spending');
    const biggest = insights.find((insight) => insight.id === 'biggest-expense');
    expect(biggest?.text).toBe(
      `Maior gasto único dos últimos 3 meses: Aluguel (${formatBRL(1500)}) em Moradia.`,
    );
  });

  it('omite comparação com mês anterior quando não há mês anterior', () => {
    const marchOnly = FIXTURE_TRANSACTIONS.filter((tx) =>
      tx.date.startsWith('2026-03'),
    );
    expect(ids(marchOnly, 'overview')).toEqual([
      'savings',
      'top-category',
      'balance',
    ]);
  });

  it('sinaliza gastos superiores às receitas', () => {
    const overspent: Transaction[] = [
      {
        id: 'a',
        date: '2026-03-05',
        description: 'Salário',
        category: 'Salário',
        amount: 1000,
        type: 'income',
        account: 'corrente',
      },
      {
        id: 'b',
        date: '2026-03-10',
        description: 'Aluguel',
        category: 'Moradia',
        amount: 1500,
        type: 'expense',
        account: 'corrente',
      },
    ];

    const savings = getInsights(overspent, 'savings')[0];
    expect(savings).toEqual({
      id: 'savings',
      tone: 'negative',
      text: `No mês mais recente as despesas superaram as receitas em ${formatBRL(500)}.`,
    });
  });

  it('sinaliza mês sem receitas', () => {
    const onlyExpenses: Transaction[] = [
      {
        id: 'a',
        date: '2026-03-10',
        description: 'Mercado',
        category: 'Alimentação',
        amount: 1000,
        type: 'expense',
        account: 'corrente',
      },
    ];

    const savings = getInsights(onlyExpenses, 'savings')[0];
    expect(savings).toEqual({
      id: 'savings',
      tone: 'negative',
      text: `O mês mais recente teve ${formatBRL(1000)} em despesas e nenhuma receita registrada.`,
    });
  });

  it('indica gastos estáveis quando a variação é menor que 0,5%', () => {
    const stable: Transaction[] = [
      {
        id: 'a',
        date: '2026-03-10',
        description: 'Mercado',
        category: 'Alimentação',
        amount: 1000,
        type: 'expense',
        account: 'corrente',
      },
      {
        id: 'b',
        date: '2026-02-10',
        description: 'Mercado',
        category: 'Alimentação',
        amount: 1000,
        type: 'expense',
        account: 'corrente',
      },
    ];

    const change = getInsights(stable, 'spending').find(
      (insight) => insight.id === 'spending-change',
    );
    expect(change).toEqual({
      id: 'spending-change',
      tone: 'neutral',
      text: 'Os gastos do mês mais recente ficaram estáveis em relação ao mês anterior.',
    });
  });
});
