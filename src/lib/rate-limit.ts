export type RateLimiterOptions = {
  limit: number;
  windowMs: number;
  now?: () => number;
};

export type RateLimitResult = {
  allowed: boolean;
  retryAfterMs: number;
};

export type RateLimiter = {
  check: (key: string) => RateLimitResult;
  reset: () => void;
};

/**
 * Rate limiter em memória (sliding window) para proteger o Server Action
 * contra abuso. Em ambientes serverless/multi-instância cada instância tem
 * o próprio contador — para produção real use Redis/Upstash.
 */
export function createRateLimiter({
  limit,
  windowMs,
  now = Date.now,
}: RateLimiterOptions): RateLimiter {
  const hits = new Map<string, number[]>();

  return {
    check(key: string): RateLimitResult {
      const current = now();
      const windowStart = current - windowMs;
      const recent = (hits.get(key) ?? []).filter((timestamp) => timestamp > windowStart);

      if (recent.length >= limit) {
        hits.set(key, recent);
        const retryAfterMs = Math.max(0, (recent[0] ?? current) + windowMs - current);
        return { allowed: false, retryAfterMs };
      }

      recent.push(current);
      hits.set(key, recent);

      // Evita crescimento ilimitado do Map em execuções longas.
      if (hits.size > 1000) {
        for (const [entryKey, timestamps] of hits) {
          if (timestamps.every((timestamp) => timestamp <= windowStart)) {
            hits.delete(entryKey);
          }
        }
      }

      return { allowed: true, retryAfterMs: 0 };
    },
    reset(): void {
      hits.clear();
    },
  };
}
