import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_MODEL,
  FALLBACK_SCREEN,
  generateScreen,
  parseModelOutput,
  type CreateCompletion,
} from '@/lib/ai/generate-screen';
import type { GenUIScreen } from '@/lib/ui-schema';

const validPayload = {
  layout: 'single-col',
  assistantMessage: 'Mostrando seu saldo.',
  elements: [
    { component: 'BalanceCard', props: { showTrend: true, accountType: 'corrente' } },
  ],
};

const currentScreen: GenUIScreen = {
  layout: 'single-col',
  assistantMessage: 'Seu saldo do mês.',
  elements: [
    {
      component: 'MonthlyExpensesChart',
      props: { chartType: 'bar', period: 'current_month' },
    },
  ],
};

function completionWith(content: string | null | undefined) {
  return {
    choices: [{ message: { content } }],
  };
}

describe('parseModelOutput', () => {
  it('retorna a tela validada quando o JSON está correto', () => {
    const result = parseModelOutput(JSON.stringify(validPayload));
    expect(result).toEqual({ ok: true, screen: validPayload });
  });

  it('falha em JSON malformado sem lançar exceção', () => {
    const result = parseModelOutput('{"layout": "single-col"');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toContain('JSON');
  });

  it('falha quando o payload viola o contrato', () => {
    const result = parseModelOutput(
      JSON.stringify({ ...validPayload, elements: [] }),
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toContain('Guardrail');
  });

  it('aceita os componentes de análise do catálogo estendido', () => {
    const payload = {
      layout: 'grid-2-cols',
      assistantMessage: 'Análise completa das suas finanças.',
      elements: [
        { component: 'CategoryBreakdown', props: { period: 'last_3_months', limit: 3 } },
        { component: 'CashFlowCard', props: { period: 'current_month' } },
        { component: 'MonthlyTrendChart', props: { months: 6 } },
        { component: 'InsightsCard', props: { emphasis: 'spending' } },
      ],
    };

    expect(parseModelOutput(JSON.stringify(payload))).toEqual({
      ok: true,
      screen: payload,
    });
  });
});

describe('generateScreen', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('chama a Groq com Structured Outputs strict e modelo padrão', async () => {
    const createCompletion = vi.fn<CreateCompletion>(async () =>
      completionWith(JSON.stringify(validPayload)),
    );

    const result = await generateScreen('Quero ver meu saldo', createCompletion);

    expect(result).toEqual({
      ok: true,
      fallback: false,
      screen: validPayload,
    });
    expect(createCompletion).toHaveBeenCalledTimes(1);

    const params = createCompletion.mock.calls[0]![0];
    expect(params.model).toBe(DEFAULT_MODEL);
    expect(params.response_format.type).toBe('json_schema');
    expect(params.response_format.json_schema.strict).toBe(true);
    expect(params.messages).toHaveLength(1);
    expect(params.messages[0]!.content).toContain('Quero ver meu saldo');
    expect(params.temperature).toBeGreaterThan(0);
  });

  it('permite sobrescrever o modelo', async () => {
    const createCompletion = vi.fn<CreateCompletion>(async () =>
      completionWith(JSON.stringify(validPayload)),
    );

    await generateScreen('Quero saldo', createCompletion, {
      model: 'openai/gpt-oss-20b',
    });

    expect(createCompletion.mock.calls[0]![0].model).toBe('openai/gpt-oss-20b');
  });

  it('envia o contexto de metadados dos dados do usuário na mensagem', async () => {
    const createCompletion = vi.fn<CreateCompletion>(async () =>
      completionWith(JSON.stringify(validPayload)),
    );

    await generateScreen('Onde gasto mais?', createCompletion, {
      dataContext: {
        totalTransacoes: 4,
        categorias: ['Alimentação', 'Lazer'],
        contasComDados: ['corrente'],
        periodo: { de: '2026-01-01', ate: '2026-03-31' },
      },
    });

    const content = createCompletion.mock.calls[0]![0].messages[0]!.content;
    expect(content).toContain('"totalTransacoes":4');
    expect(content).toContain('Alimentação');
    expect(content).toContain('<CONTEXTO_DOS_DADOS>');
  });

  it('usa fallback quando a resposta não é JSON', async () => {
    const createCompletion = vi.fn<CreateCompletion>(async () =>
      completionWith('não é json'),
    );

    const result = await generateScreen('Quero saldo', createCompletion);

    expect(result).toMatchObject({
      ok: true,
      fallback: true,
      screen: FALLBACK_SCREEN,
    });
  });

  it('usa fallback quando a resposta viola o schema', async () => {
    const createCompletion = vi.fn<CreateCompletion>(async () =>
      completionWith(
        JSON.stringify({
          ...validPayload,
          elements: [{ component: 'ComponenteInventado', props: {} }],
        }),
      ),
    );

    const result = await generateScreen('Quero saldo', createCompletion);

    expect(result).toMatchObject({
      ok: true,
      fallback: true,
      screen: FALLBACK_SCREEN,
    });
  });

  it.each([null, undefined, ''])(
    'usa fallback quando a resposta vem vazia (%s)',
    async (content) => {
      const createCompletion = vi.fn<CreateCompletion>(async () =>
        completionWith(content),
      );

      const result = await generateScreen('Quero saldo', createCompletion);

      expect(result).toMatchObject({
        ok: true,
        fallback: true,
        screen: FALLBACK_SCREEN,
      });
    },
  );

  it('mapeia erro 401 para mensagem amigável sobre a chave', async () => {
    const createCompletion = vi.fn<CreateCompletion>(async () => {
      throw Object.assign(new Error('Unauthorized'), { status: 401 });
    });

    const result = await generateScreen('Quero saldo', createCompletion);

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('GROQ_API_KEY');
  });

  it('mapeia erro 429 para mensagem de limite de requisições', async () => {
    const createCompletion = vi.fn<CreateCompletion>(async () => {
      throw Object.assign(new Error('Too Many Requests'), { status: 429 });
    });

    const result = await generateScreen('Quero saldo', createCompletion);

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('Muitas requisições');
  });

  it('mapeia erro 404 para modelo indisponível', async () => {
    const createCompletion = vi.fn<CreateCompletion>(async () => {
      throw Object.assign(new Error('model_not_found'), { status: 404 });
    });

    const result = await generateScreen('Quero saldo', createCompletion);

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('GROQ_MODEL');
  });

  it('mapeia timeout para mensagem de tempo esgotado', async () => {
    const createCompletion = vi.fn<CreateCompletion>(async () => {
      throw Object.assign(new Error('Request timed out'), {
        name: 'APIConnectionTimeoutError',
      });
    });

    const result = await generateScreen('Quero saldo', createCompletion);

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('demorou demais');
  });

  it('envia a tela atual como bloco para ajuste incremental', async () => {
    const createCompletion = vi.fn<CreateCompletion>(async () =>
      completionWith(JSON.stringify(validPayload)),
    );

    const result = await generateScreen('Troca para gráfico de pizza', createCompletion, {
      currentScreen,
    });

    expect(result).toEqual({ ok: true, fallback: false, screen: validPayload });
    const content = createCompletion.mock.calls[0]![0].messages[0]!.content;
    expect(content).toContain(`<TELA_ATUAL>\n${JSON.stringify(currentScreen)}\n</TELA_ATUAL>`);
    expect(content).toContain('Troca para gráfico de pizza');
  });

  it('mantém a tela atual quando o ajuste incremental vem fora do contrato', async () => {
    const createCompletion = vi.fn<CreateCompletion>(async () =>
      completionWith('não é json'),
    );

    const result = await generateScreen('Troca para pizza', createCompletion, {
      currentScreen,
    });

    expect(result).toMatchObject({
      ok: true,
      fallback: true,
      screen: currentScreen,
    });
    if (result.ok && result.fallback) {
      expect(result.warning).toContain('tela anterior');
    }
  });

  it.each([null, ''])(
    'mantém a tela atual quando o ajuste incremental vem vazio (%s)',
    async (content) => {
      const createCompletion = vi.fn<CreateCompletion>(async () =>
        completionWith(content),
      );

      const result = await generateScreen('Troca para pizza', createCompletion, {
        currentScreen,
      });

      expect(result).toMatchObject({
        ok: true,
        fallback: true,
        screen: currentScreen,
      });
    },
  );

  it('não vaza a mensagem crua do erro da API', async () => {
    const createCompletion = vi.fn<CreateCompletion>(async () => {
      throw Object.assign(new Error('internal secret stack detail'), {
        status: 500,
      });
    });

    const result = await generateScreen('Quero saldo', createCompletion);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).not.toContain('secret');
      expect(result.error).toContain('indisponível');
    }
  });
});
