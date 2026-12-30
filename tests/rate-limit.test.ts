import { describe, expect, it } from 'vitest';
import { createRateLimiter } from '@/lib/rate-limit';

describe('createRateLimiter', () => {
  it('permite requisições até o limite e bloqueia depois', () => {
    const current = 1_000;
    const limiter = createRateLimiter({
      limit: 2,
      windowMs: 1_000,
      now: () => current,
    });

    expect(limiter.check('ip-a').allowed).toBe(true);
    expect(limiter.check('ip-a').allowed).toBe(true);

    const blocked = limiter.check('ip-a');
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterMs).toBe(1_000);
  });

  it('libera novamente depois da janela', () => {
    let current = 0;
    const limiter = createRateLimiter({
      limit: 1,
      windowMs: 1_000,
      now: () => current,
    });

    expect(limiter.check('ip-a').allowed).toBe(true);
    current = 500;
    const blocked = limiter.check('ip-a');
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterMs).toBe(500);

    current = 1_000;
    expect(limiter.check('ip-a').allowed).toBe(true);
  });

  it('isola contadores por chave', () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 1_000 });

    expect(limiter.check('ip-a').allowed).toBe(true);
    expect(limiter.check('ip-a').allowed).toBe(false);
    expect(limiter.check('ip-b').allowed).toBe(true);
  });

  it('reset limpa os contadores', () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 1_000 });

    expect(limiter.check('ip-a').allowed).toBe(true);
    expect(limiter.check('ip-a').allowed).toBe(false);
    limiter.reset();
    expect(limiter.check('ip-a').allowed).toBe(true);
  });
});
