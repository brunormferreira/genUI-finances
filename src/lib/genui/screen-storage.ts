import type { SuccessfulScreenResult } from '@/lib/types';
import { GenUIScreenSchema, type GenUIScreen } from '@/lib/ui-schema';

export const SCREEN_STORAGE_KEY = 'genui-finance:screen:v1';

// Payload máximo aceito do localStorage antes de rodar o Zod.
const MAX_STORED_SCREEN_BYTES = 16_000;
const MAX_WARNING_LENGTH = 300;

export type StoredScreen = {
  screen: GenUIScreen;
  fallback: boolean;
  warning?: string;
};

/**
 * Valida o conteúdo salvo no localStorage contra o contrato Zod.
 * Nunca lança exceção: retorna null para qualquer payload inválido.
 */
export function parseStoredScreen(raw: string | null): StoredScreen | null {
  if (!raw || raw.length > MAX_STORED_SCREEN_BYTES) return null;

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }

  if (typeof data !== 'object' || data === null) return null;

  const record = data as {
    screen?: unknown;
    fallback?: unknown;
    warning?: unknown;
  };
  const parsedScreen = GenUIScreenSchema.safeParse(record.screen);
  if (!parsedScreen.success) return null;

  const isFallback = record.fallback === true;
  if (
    isFallback &&
    typeof record.warning === 'string' &&
    record.warning.trim().length > 0
  ) {
    return {
      screen: parsedScreen.data,
      fallback: true,
      warning: record.warning.slice(0, MAX_WARNING_LENGTH),
    };
  }

  return { screen: parsedScreen.data, fallback: false };
}

export function toScreenResult(stored: StoredScreen): SuccessfulScreenResult {
  if (stored.fallback && stored.warning) {
    return {
      ok: true,
      screen: stored.screen,
      fallback: true,
      warning: stored.warning,
    };
  }
  return { ok: true, screen: stored.screen, fallback: false };
}

export function loadStoredScreen(): StoredScreen | null {
  if (typeof window === 'undefined') return null;
  try {
    return parseStoredScreen(window.localStorage.getItem(SCREEN_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function clearStoredScreen(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SCREEN_STORAGE_KEY);
  } catch {
    // localStorage indisponível: nada persistido para limpar.
  }
}

export function saveStoredScreen(result: SuccessfulScreenResult): void {
  if (typeof window === 'undefined') return;
  try {
    // Persiste apenas a composição: avisos de fallback são eventos daquela
    // requisição e não devem reaparecer ao recarregar a página.
    window.localStorage.setItem(
      SCREEN_STORAGE_KEY,
      JSON.stringify({ screen: result.screen }),
    );
  } catch {
    // localStorage indisponível (modo privado/cota cheia): mantém só em memória.
  }
}
