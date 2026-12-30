'use server';

import { headers } from 'next/headers';
import Groq from 'groq-sdk';
import {
  DEFAULT_MODEL,
  generateScreen,
  type CompletionRequest,
  type CompletionResponse,
  type CreateCompletion,
} from '@/lib/ai/generate-screen';
import {
  DataContextSchema,
  EMPTY_DATA_CONTEXT,
  type DataContext,
} from '@/lib/finance/schema';
import { createRateLimiter } from '@/lib/rate-limit';
import type { GenerateScreenResult } from '@/lib/types';
import { GenUIScreenSchema, PromptSchema, type GenUIScreen } from '@/lib/ui-schema';

const MAX_CURRENT_SCREEN_BYTES = 8_000;

const MODEL = process.env.GROQ_MODEL?.trim() || DEFAULT_MODEL;

const rateLimiter = createRateLimiter({ limit: 10, windowMs: 60_000 });

class MissingApiKeyError extends Error {
  constructor() {
    super('GROQ_API_KEY ausente');
    this.name = 'MissingApiKeyError';
  }
}

let cachedClient: Groq | null = null;
let cachedApiKey: string | null = null;

function getGroqClient(): Groq {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) throw new MissingApiKeyError();

  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedApiKey = apiKey;
    cachedClient = new Groq({
      apiKey,
      timeout: 15_000,
      maxRetries: 1,
    });
  }

  return cachedClient;
}

async function getClientKey(): Promise<string> {
  try {
    const requestHeaders = await headers();
    const forwardedFor = requestHeaders.get('x-forwarded-for');
    const ip = forwardedFor?.split(',')[0]?.trim();
    return ip || requestHeaders.get('x-real-ip') || 'local';
  } catch {
    return 'local';
  }
}

function parseDataContext(rawDataContext: unknown): DataContext {
  const parsed = DataContextSchema.safeParse(rawDataContext);
  // Contexto é só um resumo opcional: se vier inválido, segue sem contexto.
  return parsed.success ? parsed.data : EMPTY_DATA_CONTEXT;
}

function parseCurrentScreen(rawCurrentScreen: unknown): GenUIScreen | undefined {
  if (rawCurrentScreen === undefined || rawCurrentScreen === null) return undefined;

  try {
    // Guarda contra payloads gigantes antes de rodar o Zod.
    if (JSON.stringify(rawCurrentScreen).length > MAX_CURRENT_SCREEN_BYTES) {
      return undefined;
    }
  } catch {
    return undefined;
  }

  const parsed = GenUIScreenSchema.safeParse(rawCurrentScreen);
  // A tela atual é opcional: se vier inválida, o pedido vira uma geração nova.
  return parsed.success ? parsed.data : undefined;
}

export async function generateDynamicScreen(
  rawPrompt: string,
  rawDataContext?: unknown,
  rawCurrentScreen?: unknown,
): Promise<GenerateScreenResult> {
  const parsedPrompt = PromptSchema.safeParse(rawPrompt);

  if (!parsedPrompt.success) {
    return {
      ok: false,
      error: parsedPrompt.error.issues[0]?.message ?? 'Pedido inválido.',
    };
  }

  const clientKey = await getClientKey();
  const rateLimit = rateLimiter.check(clientKey);

  if (!rateLimit.allowed) {
    const seconds = Math.max(1, Math.ceil(rateLimit.retryAfterMs / 1000));
    return {
      ok: false,
      error: `Muitas solicitações. Tente novamente em ${seconds}s.`,
    };
  }

  let client: Groq;
  try {
    client = getGroqClient();
  } catch (error) {
    if (error instanceof MissingApiKeyError) {
      return {
        ok: false,
        error:
          'GROQ_API_KEY não configurada. Crie um arquivo .env.local com sua chave (veja .env.example).',
      };
    }
    throw error;
  }

  const createCompletion: CreateCompletion = async (params: CompletionRequest) => {
    const completion = await client.chat.completions.create(
      params as unknown as Parameters<typeof client.chat.completions.create>[0],
    );
    return completion as unknown as CompletionResponse;
  };

  return generateScreen(parsedPrompt.data, createCompletion, {
    model: MODEL,
    dataContext: parseDataContext(rawDataContext),
    currentScreen: parseCurrentScreen(rawCurrentScreen),
  });
}
