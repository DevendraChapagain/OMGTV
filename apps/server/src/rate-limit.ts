export interface LimitResult {
  allowed: boolean;
  retryAfterMs: number;
}

export class SlidingWindowLimiter {
  private readonly hits = new Map<string, number[]>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
  ) {}

  check(key: string, now = Date.now()): LimitResult {
    const windowStart = now - this.windowMs;
    const existing = this.hits.get(key);
    const recent = existing ? existing.filter((time) => time > windowStart) : [];

    if (recent.length >= this.limit) {
      const oldest = recent[0] ?? now;
      this.hits.set(key, recent);
      return {
        allowed: false,
        retryAfterMs: Math.max(0, oldest + this.windowMs - now),
      };
    }

    recent.push(now);
    this.hits.set(key, recent);
    return { allowed: true, retryAfterMs: 0 };
  }

  prune(now = Date.now()): void {
    const windowStart = now - this.windowMs;
    for (const [key, times] of this.hits) {
      const recent = times.filter((time) => time > windowStart);
      if (recent.length === 0) this.hits.delete(key);
      else this.hits.set(key, recent);
    }
  }

  get size(): number {
    return this.hits.size;
  }
}
