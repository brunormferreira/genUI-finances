import { describe, expect, it } from 'vitest';
import {
  getBalance,
  getCashFlow,
  getCategoryBreakdown,
  getDataContext,
  getExpenses,
  getMonthlyFlow,
  getTransactions,
} from '@/lib/finance/analytics';
import {
  EMPTY_DATA_CONTEXT,
  TransactionSchema,
  type DataContext,
} from '@/lib/finance/schema';
import { SEED_TRANSACTIONS } from '@/lib/finance/seed';
import { FIXTURE_TRANSACTIONS } from './fixtures';

describe('getBalance', () => {
  it('consolida receitas, despesas e variação vs. mês anterior (todas)', () => {
    expect(getBalance(FIXTURE_TRANSACTIONS, 'todas')).toEqual({
      amount: 5400,
      income: 9200,
      expense: 3800,
      trendPct: 15.63,
      hasData: true,
    });
  });

  it('filtra por conta corrente', () => {
    expect(getBalance(FIXTURE_TRANSACTIONS, 'corrente')).toEqual({
      amount: 5200,
      income: 9000,
      expense: 3800,
      trendPct: 9.38,
      hasData: true,
    });
  });

  it('retorna trendPct nulo quando não há mês anterior para comparar', () => {
    const balance = getBalance(FIXTURE_TRANSACTIONS, 'investimentos');
    expect(balance).toEqual({
      amount: 200,
      income: 200,
      expense: 0,
      trendPct: null,
      hasData: true,
    });
  });

  it('retorna estado vazio sem transações', () => {
    expect(getBalance([], 'todas')).toEqual({
      amount: 0,
      income: 0,
      expense: 0,
      trendPct: null,
      hasData: false,
    });
  });
});

describe('getExpenses', () => {
  it('agrupa por categoria normalizada no mês mais recente', () => {
    expect(getExpenses(FIXTURE_TRANSACTIONS, 'current_month')).toEqual({
      data: [{ category: 'Alimentação', amount: 1500 }],
      total: 1500,
      hasData: true,
    });
  });

  it('soma os últimos 3 meses e ordena por valor decrescente', () => {
    expect(getExpenses(FIXTURE_TRANSACTIONS, 'last_3_months')).toEqual({
      data: [
        { category: 'Alimentação', amount: 2300 },
        { category: 'Moradia', amount: 1500 },
      ],
      total: 3800,
      hasData: true,
    });
  });

  it('retorna vazio sem transações', () => {
    expect(getExpenses([], 'current_month')).toEqual({
      data: [],
      total: 0,
      hasData: false,
    });
  });
});

describe('getTransactions', () => {
  it('ordena da mais recente para a mais antiga e respeita o limit', () => {
    const result = getTransactions(FIXTURE_TRANSACTIONS, { limit: 2 });
    expect(result.map((tx) => tx.id)).toEqual(['4', '3']);
  });

  it('filtra por categoria ignorando acentos e maiúsculas', () => {
    const comAcento = getTransactions(FIXTURE_TRANSACTIONS, {
      limit: 10,
      categoryFilter: 'alimentação',
    });
    const semAcento = getTransactions(FIXTURE_TRANSACTIONS, {
      limit: 10,
      categoryFilter: 'ALIMENTACAO',
    });

    expect(comAcento.map((tx) => tx.id)).toEqual(['3', '2', '5']);
    expect(semAcento).toEqual(comAcento);
  });

  it('aplica o filtro antes do limit', () => {
    const result = getTransactions(FIXTURE_TRANSACTIONS, {
      limit: 1,
      categoryFilter: 'aliment',
    });
    expect(result.map((tx) => tx.id)).toEqual(['3']);
  });

  it('limita valores fora do intervalo', () => {
    expect(getTransactions(FIXTURE_TRANSACTIONS, { limit: 0 })).toHaveLength(1);
    expect(
      getTransactions(FIXTURE_TRANSACTIONS, { limit: 999 }),
    ).toHaveLength(FIXTURE_TRANSACTIONS.length);
  });

  it('aceita filtro nulo ou vazio', () => {
    expect(
      getTransactions(FIXTURE_TRANSACTIONS, { limit: 7, categoryFilter: null }),
    ).toHaveLength(7);
    expect(
      getTransactions(FIXTURE_TRANSACTIONS, { limit: 7, categoryFilter: '   ' }),
    ).toHaveLength(7);
  });

  it('retorna lista vazia para categoria inexistente', () => {
    expect(
      getTransactions(FIXTURE_TRANSACTIONS, {
        limit: 5,
        categoryFilter: 'criptomoedas',
      }),
    ).toEqual([]);
  });
});

describe('getCashFlow', () => {
  it('calcula receitas, despesas, resultado e taxa de poupança do mês mais recente', () => {
    expect(getCashFlow(FIXTURE_TRANSACTIONS, 'current_month')).toEqual({
      income: 5200,
      expense: 1500,
      net: 3700,
      savingsRatePct: 71.15,
      transactionCount: 4,
      hasData: true,
    });
  });

  it('calcula o fluxo dos últimos 3 meses', () => {
    expect(getCashFlow(FIXTURE_TRANSACTIONS, 'last_3_months')).toEqual({
      income: 9200,
      expense: 3800,
      net: 5400,
      savingsRatePct: 58.7,
      transactionCount: 7,
      hasData: true,
    });
  });

  it('retorna taxa nula quando não há receitas no período', () => {
    const onlyExpenses = FIXTURE_TRANSACTIONS.filter(
      (tx) => tx.type === 'expense',
    );
    const flow = getCashFlow(onlyExpenses, 'current_month');
    expect(flow.income).toBe(0);
    expect(flow.savingsRatePct).toBeNull();
    expect(flow.hasData).toBe(true);
  });

  it('retorna estado vazio sem transações', () => {
    expect(getCashFlow([], 'current_month')).toEqual({
      income: 0,
      expense: 0,
      net: 0,
      savingsRatePct: null,
      transactionCount: 0,
      hasData: false,
    });
  });
});

describe('getCategoryBreakdown', () => {
  it('calcula participação, contagem e ticket médio', () => {
    expect(
      getCategoryBreakdown(FIXTURE_TRANSACTIONS, 'last_3_months', 1),
    ).toEqual({
      rows: [
        {
          category: 'Alimentação',
          amount: 2300,
          sharePct: 60.53,
          count: 3,
          average: 766.67,
        },
      ],
      total: 3800,
      categoryCount: 2,
      hasData: true,
    });
  });

  it('usa o mês mais recente quando period é current_month', () => {
    const breakdown = getCategoryBreakdown(
      FIXTURE_TRANSACTIONS,
      'current_month',
      5,
    );
    expect(breakdown.total).toBe(1500);
    expect(breakdown.categoryCount).toBe(1);
    expect(breakdown.rows[0]).toMatchObject({
      category: 'Alimentação',
      amount: 1500,
      sharePct: 100,
      count: 2,
      average: 750,
    });
  });

  it('retorna estado vazio sem transações', () => {
    expect(getCategoryBreakdown([], 'current_month')).toEqual({
      rows: [],
      total: 0,
      categoryCount: 0,
      hasData: false,
    });
  });
});

describe('getMonthlyFlow', () => {
  it('retorna os pontos em ordem cronológica com meses zerados quando necessário', () => {
    expect(getMonthlyFlow(FIXTURE_TRANSACTIONS, 3)).toEqual({
      points: [
        { month: '2026-01', income: 0, expense: 1500 },
        { month: '2026-02', income: 4000, expense: 800 },
        { month: '2026-03', income: 5200, expense: 1500 },
      ],
      hasData: true,
    });
  });

  it('preenche meses sem movimentação com zero', () => {
    const { points, hasData } = getMonthlyFlow(FIXTURE_TRANSACTIONS, 6);
    expect(hasData).toBe(true);
    expect(points).toHaveLength(6);
    expect(points[0]).toEqual({ month: '2025-10', income: 0, expense: 0 });
    expect(points[5]!.month).toBe('2026-03');
  });

  it('retorna vazio sem transações', () => {
    expect(getMonthlyFlow([], 6)).toEqual({ points: [], hasData: false });
  });
});

describe('getDataContext', () => {
  it('envia apenas metadados: categorias normalizadas, contas e período', () => {
    const context = getDataContext(FIXTURE_TRANSACTIONS);
    const expected: DataContext = {
      totalTransacoes: 7,
      categorias: ['Alimentação', 'Investimentos', 'Moradia', 'Salário'],
      contasComDados: ['corrente', 'investimentos'],
      periodo: { de: '2026-01-10', ate: '2026-03-15' },
    };
    expect(context).toEqual(expected);

    // Nenhum valor, descrição ou transação individual vai para o contexto.
    const serialized = JSON.stringify(context);
    expect(serialized).not.toContain('5000');
    expect(serialized).not.toContain('Mercado');
    expect(serialized).not.toContain('amount');
    expect(serialized).not.toContain('description');
  });

  it('retorna o contexto vazio sem transações', () => {
    expect(getDataContext([])).toEqual(EMPTY_DATA_CONTEXT);
  });
});

describe('SEED_TRANSACTIONS', () => {
  it('tem transações válidas, ids únicos e cobre os 6 meses', () => {
    const ids = new Set(SEED_TRANSACTIONS.map((tx) => tx.id));
    expect(ids.size).toBe(SEED_TRANSACTIONS.length);
    expect(SEED_TRANSACTIONS.length).toBeGreaterThan(20);

    for (const transaction of SEED_TRANSACTIONS) {
      expect(TransactionSchema.safeParse(transaction).success).toBe(true);
    }

    const context = getDataContext(SEED_TRANSACTIONS);
    expect(context.contasComDados).toEqual(['corrente', 'investimentos']);
    expect(context.categorias).toContain('Alimentação');
    expect(context.periodo?.de.startsWith('2026-07')).toBe(true);
    expect(context.periodo?.ate.startsWith('2026-12')).toBe(true);
  });
});
