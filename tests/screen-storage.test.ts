import { describe, expect, it } from 'vitest';
import {
  parseStoredScreen,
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
  it('usa uma chave versionada no localStorage', () => {
    expect(SCREEN_STORAGE_KEY).toContain('genui-finance');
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
