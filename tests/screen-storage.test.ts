import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  clearStoredScreen,
  parseStoredScreen,
  saveStoredScreen,
  SCREEN_STORAGE_KEY,
  toScreenResult,
} from '@/lib/genui/screen-storage';
import type { GenUIScreen } from '@/lib/ui-schema';

const screen: GenUIScreen = {
  layout: 'single-col',
  assistantMessage: 'Seu saldo.',
  elements: [
    { component: 'BalanceCard', props: { showTrend: true, accountType: 'todas' } },
  ],
};

describe('screen-storage', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('usa uma chave versionada no localStorage', () => {
    expect(SCREEN_STORAGE_KEY).toContain('genui-finance');
  });

  it('salva apenas a composição, sem aviso de fallback', () => {
    const setItem = vi.fn();
    vi.stubGlobal('window', {
      localStorage: { setItem, getItem: vi.fn(), removeItem: vi.fn() },
    });

    saveStoredScreen({ ok: true, screen, fallback: true, warning: 'Aviso' });

    expect(setItem).toHaveBeenCalledWith(
      SCREEN_STORAGE_KEY,
      JSON.stringify({ screen }),
    );
  });

  it('remove a tela salva ao limpar a sessão', () => {
    const removeItem = vi.fn();
    vi.stubGlobal('window', {
      localStorage: { setItem: vi.fn(), getItem: vi.fn(), removeItem },
    });

    clearStoredScreen();

    expect(removeItem).toHaveBeenCalledWith(SCREEN_STORAGE_KEY);
  });

  it('restaura uma tela válida sem fallback', () => {
    const raw = JSON.stringify({ screen, fallback: false });
    expect(parseStoredScreen(raw)).toEqual({ screen, fallback: false });
  });

  it('restaura aviso de fallback quando presente', () => {
    const raw = JSON.stringify({
      screen,
      fallback: true,
      warning: 'Mantive a tela anterior.',
    });
    expect(parseStoredScreen(raw)).toEqual({
      screen,
      fallback: true,
      warning: 'Mantive a tela anterior.',
    });
  });

  it('ignora fallback sem aviso válido', () => {
    const raw = JSON.stringify({ screen, fallback: true, warning: '  ' });
    expect(parseStoredScreen(raw)).toEqual({ screen, fallback: false });
  });

  it.each([
    null,
    '',
    'não é json',
    'null',
    JSON.stringify({ screen: { layout: 'single-col' }, fallback: false }),
    JSON.stringify({ screen: { ...screen, elements: [] }, fallback: false }),
    'x'.repeat(20_000),
  ])('retorna null para conteúdo inválido (%#)', (raw) => {
    expect(parseStoredScreen(raw)).toBeNull();
  });

  it('converte para o resultado usado pela página', () => {
    expect(toScreenResult({ screen, fallback: false })).toEqual({
      ok: true,
      screen,
      fallback: false,
    });
    expect(
      toScreenResult({ screen, fallback: true, warning: 'Aviso' }),
    ).toEqual({
      ok: true,
      screen,
      fallback: true,
      warning: 'Aviso',
    });
  });
});
