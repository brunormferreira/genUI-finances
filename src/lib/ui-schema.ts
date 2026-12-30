import { z } from 'zod';

export const LAYOUTS = ['single-col', 'grid-2-cols'] as const;
export const ACCOUNT_TYPES = ['corrente', 'investimentos', 'todas'] as const;
export const CHART_TYPES = ['bar', 'pie'] as const;
export const EXPENSE_PERIODS = ['current_month', 'last_3_months'] as const;
export const INSIGHT_EMPHASES = ['overview', 'spending', 'savings'] as const;

export const MAX_PROMPT_LENGTH = 500;
export const MAX_ELEMENTS = 4;
export const MAX_TRANSACTION_LIMIT = 10;
export const MAX_CATEGORY_LENGTH = 40;

export const PromptSchema = z
  .string()
  .trim()
  .min(1, 'Descreva o que você quer visualizar.')
  .max(MAX_PROMPT_LENGTH, `O pedido deve ter no máximo ${MAX_PROMPT_LENGTH} caracteres.`);

const BalanceCardSchema = z.object({
  component: z.literal('BalanceCard'),
  props: z.object({
    showTrend: z.boolean().default(true).describe('Exibir percentual de variação'),
    accountType: z.enum(ACCOUNT_TYPES).default('todas').describe('Tipo de conta'),
  }),
});

const MonthlyExpensesChartSchema = z.object({
  component: z.literal('MonthlyExpensesChart'),
  props: z.object({
    chartType: z.enum(CHART_TYPES).default('bar').describe('Tipo de gráfico'),
    period: z.enum(EXPENSE_PERIODS).default('current_month').describe('Período dos gastos'),
  }),
});

const RecentTransactionsSchema = z.object({
  component: z.literal('RecentTransactions'),
  props: z.object({
    limit: z
      .number()
      .int('limit deve ser um número inteiro')
      .min(1)
      .max(MAX_TRANSACTION_LIMIT)
      .default(5)
      .describe('Quantidade de transações'),
    categoryFilter: z
      .string()
      .trim()
      .min(1)
      .max(MAX_CATEGORY_LENGTH)
      .nullable()
      .optional()
      .describe('Categoria para filtrar (ou null quando não houver filtro)'),
  }),
});

const CategoryBreakdownSchema = z.object({
  component: z.literal('CategoryBreakdown'),
  props: z.object({
    period: z.enum(EXPENSE_PERIODS).default('current_month').describe('Período analisado'),
    limit: z
      .number()
      .int('limit deve ser um número inteiro')
      .min(1)
      .max(10)
      .default(5)
      .describe('Quantidade de categorias exibidas'),
  }),
});

const CashFlowCardSchema = z.object({
  component: z.literal('CashFlowCard'),
  props: z.object({
    period: z.enum(EXPENSE_PERIODS).default('current_month').describe('Período analisado'),
  }),
});

const MonthlyTrendChartSchema = z.object({
  component: z.literal('MonthlyTrendChart'),
  props: z.object({
    months: z
      .union([z.literal(3), z.literal(6), z.literal(12)])
      .default(6)
      .describe('Quantidade de meses no histórico'),
  }),
});

const InsightsCardSchema = z.object({
  component: z.literal('InsightsCard'),
  props: z.object({
    emphasis: z
      .enum(INSIGHT_EMPHASES)
      .default('overview')
      .describe('Foco dos destaques'),
  }),
});

export const UIElementSchema = z.discriminatedUnion('component', [
  BalanceCardSchema,
  MonthlyExpensesChartSchema,
  RecentTransactionsSchema,
  CategoryBreakdownSchema,
  CashFlowCardSchema,
  MonthlyTrendChartSchema,
  InsightsCardSchema,
]);

export const GenUIScreenSchema = z.object({
  layout: z.enum(LAYOUTS).default('single-col').describe('Layout da tela'),
  assistantMessage: z
    .string()
    .trim()
    .min(1, 'assistantMessage não pode ser vazia')
    .max(280, 'assistantMessage deve ter no máximo 280 caracteres')
    .describe('Breve resposta textual contextual'),
  elements: z
    .array(UIElementSchema)
    .min(1, 'A tela precisa de pelo menos um componente')
    .max(MAX_ELEMENTS, `A tela aceita no máximo ${MAX_ELEMENTS} componentes`)
    .refine((items) => new Set(items.map((item) => item.component)).size === items.length, {
      message: 'Não repita o mesmo componente na mesma tela',
    }),
});

export type Layout = (typeof LAYOUTS)[number];
export type AccountType = (typeof ACCOUNT_TYPES)[number];
export type ChartType = (typeof CHART_TYPES)[number];
export type ExpensePeriod = (typeof EXPENSE_PERIODS)[number];
export type InsightEmphasis = (typeof INSIGHT_EMPHASES)[number];

export type GenUIScreen = z.infer<typeof GenUIScreenSchema>;
export type UIElement = z.infer<typeof UIElementSchema>;
export type BalanceCardProps = Extract<UIElement, { component: 'BalanceCard' }>['props'];
export type MonthlyExpensesChartProps = Extract<
  UIElement,
  { component: 'MonthlyExpensesChart' }
>['props'];
export type RecentTransactionsProps = Extract<
  UIElement,
  { component: 'RecentTransactions' }
>['props'];
export type CategoryBreakdownProps = Extract<
  UIElement,
  { component: 'CategoryBreakdown' }
>['props'];
export type CashFlowCardProps = Extract<
  UIElement,
  { component: 'CashFlowCard' }
>['props'];
export type MonthlyTrendChartProps = Extract<
  UIElement,
  { component: 'MonthlyTrendChart' }
>['props'];
export type InsightsCardProps = Extract<
  UIElement,
  { component: 'InsightsCard' }
>['props'];
