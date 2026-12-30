import type { GenUIScreen } from './ui-schema';

export type GenerateScreenResult =
  | { ok: true; screen: GenUIScreen; fallback: false }
  | { ok: true; screen: GenUIScreen; fallback: true; warning: string }
  | { ok: false; error: string };
