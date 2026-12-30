/**
 * JSON Schema enviado à Groq em modo Structured Outputs (strict: true).
 *
 * Restrições do strict mode:
 * - todo objeto precisa de "additionalProperties": false;
 * - todas as propriedades precisam estar em "required";
 * - campos opcionais são representados como união com null.
 *
 * As mesmas regras de negócio (limites, defaults, unicidade) são reforçadas
 * depois pelo Zod em `src/lib/ui-schema.ts`.
 */
export const GROQ_RESPONSE_FORMAT = {
  type: 'json_schema',
  json_schema: {
    name: 'genui_screen',
    strict: true,
    schema: {
      type: 'object',
      properties: {
        layout: {
          type: 'string',
          enum: ['single-col', 'grid-2-cols'],
          description: 'single-col para 1 componente; grid-2-cols para 2 ou mais.',
        },
        assistantMessage: {
          type: 'string',
          description: 'Frase curta em pt-BR resumindo a tela montada (máx. 280 caracteres).',
        },
        elements: {
          type: 'array',
          minItems: 1,
          maxItems: 4,
          description: 'Componentes da tela, sem repetir o mesmo componente.',
          items: {
            anyOf: [
              {
                type: 'object',
                properties: {
                  component: { type: 'string', enum: ['BalanceCard'] },
                  props: {
                    type: 'object',
                    properties: {
                      showTrend: {
                        type: 'boolean',
                        description: 'Exibir a variação percentual do resultado vs. mês anterior.',
                      },
                      accountType: {
                        type: 'string',
                        enum: ['corrente', 'investimentos', 'todas'],
                      },
                    },
                    required: ['showTrend', 'accountType'],
                    additionalProperties: false,
                  },
                },
                required: ['component', 'props'],
                additionalProperties: false,
              },
              {
                type: 'object',
                properties: {
                  component: { type: 'string', enum: ['MonthlyExpensesChart'] },
                  props: {
                    type: 'object',
                    properties: {
                      chartType: {
                        type: 'string',
                        enum: ['bar', 'pie'],
                      },
                      period: {
                        type: 'string',
                        enum: ['current_month', 'last_3_months'],
                      },
                    },
                    required: ['chartType', 'period'],
                    additionalProperties: false,
                  },
                },
                required: ['component', 'props'],
                additionalProperties: false,
              },
              {
                type: 'object',
                properties: {
                  component: { type: 'string', enum: ['RecentTransactions'] },
                  props: {
                    type: 'object',
                    properties: {
                      limit: {
                        type: 'integer',
                        description: 'Quantidade de transações (1 a 10).',
                      },
                      categoryFilter: {
                        type: ['string', 'null'],
                        description:
                          'Categoria para filtrar em pt-BR (ex.: "Alimentação") ou null quando não houver filtro.',
                      },
                    },
                    required: ['limit', 'categoryFilter'],
                    additionalProperties: false,
                  },
                },
                required: ['component', 'props'],
                additionalProperties: false,
              },
              {
                type: 'object',
                properties: {
                  component: { type: 'string', enum: ['CategoryBreakdown'] },
                  props: {
                    type: 'object',
                    properties: {
                      period: {
                        type: 'string',
                        enum: ['current_month', 'last_3_months'],
                      },
                      limit: {
                        type: 'integer',
                        description: 'Quantidade de categorias no ranking (1 a 10).',
                      },
                    },
                    required: ['period', 'limit'],
                    additionalProperties: false,
                  },
                },
                required: ['component', 'props'],
                additionalProperties: false,
              },
              {
                type: 'object',
                properties: {
                  component: { type: 'string', enum: ['CashFlowCard'] },
                  props: {
                    type: 'object',
                    properties: {
                      period: {
                        type: 'string',
                        enum: ['current_month', 'last_3_months'],
                      },
                    },
                    required: ['period'],
                    additionalProperties: false,
                  },
                },
                required: ['component', 'props'],
                additionalProperties: false,
              },
              {
                type: 'object',
                properties: {
                  component: { type: 'string', enum: ['MonthlyTrendChart'] },
                  props: {
                    type: 'object',
                    properties: {
                      months: {
                        type: 'integer',
                        enum: [3, 6, 12],
                        description: 'Quantidade de meses no histórico.',
                      },
                    },
                    required: ['months'],
                    additionalProperties: false,
                  },
                },
                required: ['component', 'props'],
                additionalProperties: false,
              },
              {
                type: 'object',
                properties: {
                  component: { type: 'string', enum: ['InsightsCard'] },
                  props: {
                    type: 'object',
                    properties: {
                      emphasis: {
                        type: 'string',
                        enum: ['overview', 'spending', 'savings'],
                        description: 'Foco dos destaques: visão geral, gastos ou economia.',
                      },
                    },
                    required: ['emphasis'],
                    additionalProperties: false,
                  },
                },
                required: ['component', 'props'],
                additionalProperties: false,
              },
            ],
          },
        },
      },
      required: ['layout', 'assistantMessage', 'elements'],
      additionalProperties: false,
    },
  },
} satisfies {
  type: 'json_schema';
  json_schema: {
    name: string;
    strict: boolean;
    schema: Record<string, unknown>;
  };
};
