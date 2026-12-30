import type { DataContext } from '@/lib/finance/schema';
import type { GenerateScreenResult } from '@/lib/types';
import { GenUIScreenSchema, type GenUIScreen } from '@/lib/ui-schema';
import { buildMessages, type ChatMessage } from './prompt';
import { mapGroqError } from './groq-errors';
import { GROQ_RESPONSE_FORMAT } from './groq-schema';

export const DEFAULT_MODEL = 'openai/gpt-oss-120b';

export const FALLBACK_SCREEN: GenUIScreen = {
  layout: 'single-col',
  assistantMessage:
    'Não consegui montar exatamente o que você pediu, mas aqui está um resumo geral das suas finanças:',
  elements: [
    {
      component: 'BalanceCard',
      props: { showTrend: true, accountType: 'todas' },
    },
  ],
};

export type CompletionRequest = {
  model: string;
  messages: ChatMessage[];
  response_format: typeof GROQ_RESPONSE_FORMAT;
  temperature: number;
  reasoning_effort: 'low' | 'medium' | 'high';
  include_reasoning: boolean;
  max_completion_tokens: number;
};

export type CompletionResponse = {
  choices?: { message?: { content?: string | null } }[];
};

export type CreateCompletion = (params: CompletionRequest) => Promise<CompletionResponse>;

export type ParseModelOutputResult =
  | { ok: true; screen: GenUIScreen }
  | { ok: false; reason: string };

export type GenerateScreenOptions = {
  model?: string;
  dataContext?: DataContext;
  /** Tela atual para ajustes incrementais (follow-up). */
  currentScreen?: GenUIScreen;
};

/**
 * Em um ajuste incremental, um fallback não deve descartar a tela que o
 * usuário já estava vendo: mantemos a tela anterior com um aviso.
 */
function fallbackResult(
  currentScreen: GenUIScreen | undefined,
  promptFailureWarning: string,
): Extract<GenerateScreenResult, { ok: true; fallback: true }> {
  if (currentScreen) {
    return {
      ok: true,
      screen: currentScreen,
      fallback: true,
      warning: 'Não consegui aplicar o ajuste, então mantive a tela anterior.',
    };
  }
  return {
    ok: true,
    screen: FALLBACK_SCREEN,
    fallback: true,
    warning: promptFailureWarning,
  };
}

/**
 * Faz o parse do conteúdo textual retornado pela Groq e valida contra o
 * contrato Zod. Nunca lança exceção: retorna o motivo da falha.
 */
export function parseModelOutput(rawContent: string): ParseModelOutputResult {
  let json: unknown;
  try {
    json = JSON.parse(rawContent);
  } catch {
    return { ok: false, reason: 'A resposta do modelo não era um JSON válido.' };
  }

  const validated = GenUIScreenSchema.safeParse(json);

  if (!validated.success) {
    const details = validated.error.issues
      .map((issue) => `${issue.path.join('.') || '(raiz)'}: ${issue.message}`)
      .join('; ');
    return { ok: false, reason: `Guardrail bloqueou payload inválido — ${details}` };
  }

  return { ok: true, screen: validated.data };
}

export async function generateScreen(
  prompt: string,
  createCompletion: CreateCompletion,
  options: GenerateScreenOptions = {},
): Promise<GenerateScreenResult> {
  const model = options.model?.trim() || DEFAULT_MODEL;

  try {
    const completion = await createCompletion({
      model,
      messages: buildMessages(prompt, options.dataContext, options.currentScreen),
      response_format: GROQ_RESPONSE_FORMAT,
      temperature: 0.6,
      reasoning_effort: 'low',
      include_reasoning: false,
      max_completion_tokens: 2048,
    });

    const rawContent = completion.choices?.[0]?.message?.content;

    if (!rawContent) {
      console.error('[genui] Resposta vazia da Groq');
      return fallbackResult(
        options.currentScreen,
        'A IA retornou uma resposta vazia. Um resumo padrão foi exibido.',
      );
    }

    const parsed = parseModelOutput(rawContent);

    if (!parsed.ok) {
      console.error('[genui]', parsed.reason);
      return fallbackResult(
        options.currentScreen,
        'A IA gerou uma tela fora do contrato e o fallback seguro foi aplicado.',
      );
    }

    return { ok: true, screen: parsed.screen, fallback: false };
  } catch (error) {
    console.error('[genui] Erro ao chamar a Groq:', error);
    return { ok: false, error: mapGroqError(error) };
  }
}
