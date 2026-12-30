import { describe, expect, it } from 'vitest';
import {
  GenUIScreenSchema,
  MAX_CATEGORY_LENGTH,
  MAX_ELEMENTS,
  MAX_PROMPT_LENGTH,
  PromptSchema,
  UIElementSchema,
} from '@/lib/ui-schema';

const ALL_COMPONENTS = [
  'BalanceCard',
  'MonthlyExpensesChart',
  'RecentTransactions',
  'CategoryBreakdown',
  'CashFlowCard',
  'MonthlyTrendChart',
  'InsightsCard',
] as const;

const validScreen = {
  layout: 'grid-2-cols',
  assistantMessage: 'Aqui está sua visão financeira.',
  elements: [
    { component: 'BalanceCard', props: { showTrend: true, accountType: 'todas' } },
    { component: 'RecentTransactions', props: { limit: 5, categoryFilter: null } },
  ],
};

describe('GenUIScreenSchema', () => {
  it('aceita uma tela válida com categoryFilter nulo', () => {
    const parsed = GenUIScreenSchema.safeParse(validScreen);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.elements).toHaveLength(2);
    }
  });

  it('aplica defaults quando props são omitidas', () => {
    const parsed = GenUIScreenSchema.parse({
      assistantMessage: 'Resumo',
      elements: [
        { component: 'BalanceCard', props: {} },
        { component: 'MonthlyExpensesChart', props: {} },
        { component: 'RecentTransactions', props: {} },
      ],
    });

    expect(parsed.layout).toBe('single-col');
    expect(parsed.elements[0]).toMatchObject({
      component: 'BalanceCard',
      props: { showTrend: true, accountType: 'todas' },
    });
    expect(parsed.elements[1]).toMatchObject({
      component: 'MonthlyExpensesChart',
      props: { chartType: 'bar', period: 'current_month' },
    });
    expect(parsed.elements[2]).toMatchObject({
      component: 'RecentTransactions',
      props: { limit: 5 },
    });
  });

  it('rejeita lista de elements vazia', () => {
    const parsed = GenUIScreenSchema.safeParse({
      layout: 'single-col',
      assistantMessage: 'Vazio',
      elements: [],
    });
    expect(parsed.success).toBe(false);
  });

  it('rejeita componentes duplicados', () => {
    const parsed = GenUIScreenSchema.safeParse({
      layout: 'grid-2-cols',
      assistantMessage: 'Duplicado',
      elements: [
        { component: 'BalanceCard', props: { showTrend: true, accountType: 'todas' } },
        { component: 'BalanceCard', props: { showTrend: false, accountType: 'corrente' } },
      ],
    });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.issues[0]?.message).toContain('mesmo componente');
    }
  });

  it.each([0, 11, 3.5])('rejeita limit inválido: %s', (limit) => {
    const parsed = GenUIScreenSchema.safeParse({
      layout: 'single-col',
      assistantMessage: 'Teste',
      elements: [{ component: 'RecentTransactions', props: { limit } }],
    });
    expect(parsed.success).toBe(false);
  });

  it('rejeita categoryFilter acima do limite de caracteres', () => {
    const parsed = GenUIScreenSchema.safeParse({
      layout: 'single-col',
      assistantMessage: 'Teste',
      elements: [
        {
          component: 'RecentTransactions',
          props: { limit: 5, categoryFilter: 'a'.repeat(MAX_CATEGORY_LENGTH + 1) },
        },
      ],
    });
    expect(parsed.success).toBe(false);
  });

  it('rejeita componente fora do catálogo', () => {
    const parsed = GenUIScreenSchema.safeParse({
      layout: 'single-col',
      assistantMessage: 'Teste',
      elements: [{ component: 'PieChart', props: {} }],
    });
    expect(parsed.success).toBe(false);
  });

  it('aplica defaults dos componentes de análise', () => {
    const parsed = GenUIScreenSchema.parse({
      assistantMessage: 'Análise',
      elements: [
        { component: 'CategoryBreakdown', props: {} },
        { component: 'CashFlowCard', props: {} },
        { component: 'MonthlyTrendChart', props: {} },
        { component: 'InsightsCard', props: {} },
      ],
    });

    expect(parsed.elements).toEqual([
      {
        component: 'CategoryBreakdown',
        props: { period: 'current_month', limit: 5 },
      },
      { component: 'CashFlowCard', props: { period: 'current_month' } },
      { component: 'MonthlyTrendChart', props: { months: 6 } },
      { component: 'InsightsCard', props: { emphasis: 'overview' } },
    ]);
  });

  it('aceita no máximo MAX_ELEMENTS componentes', () => {
    const four = GenUIScreenSchema.safeParse({
      assistantMessage: 'Quatro',
      elements: [
        { component: 'BalanceCard', props: {} },
        { component: 'CashFlowCard', props: {} },
        { component: 'MonthlyExpensesChart', props: {} },
        { component: 'InsightsCard', props: {} },
      ],
    });
    expect(four.success).toBe(true);

    const five = GenUIScreenSchema.safeParse({
      assistantMessage: 'Cinco',
      elements: [
        { component: 'BalanceCard', props: {} },
        { component: 'CashFlowCard', props: {} },
        { component: 'MonthlyExpensesChart', props: {} },
        { component: 'InsightsCard', props: {} },
        { component: 'CategoryBreakdown', props: {} },
      ],
    });
    expect(five.success).toBe(false);
    expect(MAX_ELEMENTS).toBe(4);
  });

  it.each([3, 6, 12])('aceita months válido: %s', (months) => {
    const parsed = UIElementSchema.safeParse({
      component: 'MonthlyTrendChart',
      props: { months },
    });
    expect(parsed.success).toBe(true);
  });

  it.each([0, 1, 4, 24, '6'])('rejeita months inválido: %s', (months) => {
    const parsed = UIElementSchema.safeParse({
      component: 'MonthlyTrendChart',
      props: { months },
    });
    expect(parsed.success).toBe(false);
  });

  it('rejeita emphasis inválido em InsightsCard', () => {
    const parsed = UIElementSchema.safeParse({
      component: 'InsightsCard',
      props: { emphasis: 'investments' },
    });
    expect(parsed.success).toBe(false);
  });

  it.each([0, 11, 2.5])('rejeita limit inválido em CategoryBreakdown: %s', (limit) => {
    const parsed = UIElementSchema.safeParse({
      component: 'CategoryBreakdown',
      props: { period: 'last_3_months', limit },
    });
    expect(parsed.success).toBe(false);
  });

  it('rejeita period inválido', () => {
    const parsed = UIElementSchema.safeParse({
      component: 'CashFlowCard',
      props: { period: 'last_12_months' },
    });
    expect(parsed.success).toBe(false);
  });

  it('cobre todos os componentes do catálogo', () => {
    for (const component of ALL_COMPONENTS) {
      const parsed = UIElementSchema.safeParse({ component, props: {} });
      expect(parsed.success, component).toBe(true);
    }
  });
});

describe('PromptSchema', () => {
  it('aplica trim e aceita texto válido', () => {
    const parsed = PromptSchema.parse('  Quero ver meu saldo  ');
    expect(parsed).toBe('Quero ver meu saldo');
  });

  it('rejeita prompt vazio ou só com espaços', () => {
    expect(PromptSchema.safeParse('').success).toBe(false);
    expect(PromptSchema.safeParse('   ').success).toBe(false);
  });

  it('rejeita prompt acima do limite', () => {
    const parsed = PromptSchema.safeParse('a'.repeat(MAX_PROMPT_LENGTH + 1));
    expect(parsed.success).toBe(false);
  });
});
