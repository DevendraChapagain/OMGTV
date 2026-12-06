const DAY_MS = 24 * 60 * 60 * 1000;

interface RiskOptions {
  reportThreshold: number;
  reportWindowMs: number;
  reportCooldownMs: number;
  skipThreshold: number;
  skipWindowMs: number;
  skipCooldownMs: number;
  churnThreshold: number;
  churnWindowMs: number;
  churnCooldownMs: number;
}

const DEFAULT_OPTIONS: RiskOptions = {
  reportThreshold: 3,
  reportWindowMs: DAY_MS,
  reportCooldownMs: 15 * 60 * 1000,
  skipThreshold: 30,
  skipWindowMs: 60 * 1000,
  skipCooldownMs: 2 * 60 * 1000,
  churnThreshold: 25,
  churnWindowMs: 60 * 1000,
  churnCooldownMs: 2 * 60 * 1000,
};

export interface CooldownInfo {
  active: boolean;
  retryAfterMs: number;
}

export class RiskTracker {
  private readonly reports = new Map<string, Map<string, number>>();
  private readonly skips = new Map<string, number[]>();
  private readonly joins = new Map<string, number[]>();
  private readonly cooldowns = new Map<string, number>();

  constructor(private readonly options: RiskOptions = DEFAULT_OPTIONS) {}

  recordReport(reportedClientId: string, reporterClientId: string, now = Date.now()): CooldownInfo {
    const reporters = this.reports.get(reportedClientId) ?? new Map<string, number>();
    reporters.set(reporterClientId, now);
    this.reports.set(reportedClientId, reporters);

    const windowStart = now - this.options.reportWindowMs;
    for (const [reporter, timestamp] of reporters) {
      if (timestamp < windowStart) reporters.delete(reporter);
    }

    if (reporters.size >= this.options.reportThreshold) {
      this.setCooldown(reportedClientId, this.options.reportCooldownMs, now);
      reporters.clear();
      return { active: true, retryAfterMs: this.options.reportCooldownMs };
    }

    return { active: false, retryAfterMs: 0 };
  }

  recordSkip(clientId: string, now = Date.now()): CooldownInfo {
    const triggered = this.recordWindow(
      this.skips,
      clientId,
      now,
      this.options.skipWindowMs,
      this.options.skipThreshold,
    );
    if (triggered) {
      this.setCooldown(clientId, this.options.skipCooldownMs, now);
      return { active: true, retryAfterMs: this.options.skipCooldownMs };
    }
    return { active: false, retryAfterMs: 0 };
  }

  recordJoin(clientId: string, now = Date.now()): CooldownInfo {
    const triggered = this.recordWindow(
      this.joins,
      clientId,
      now,
      this.options.churnWindowMs,
      this.options.churnThreshold,
    );
    if (triggered) {
      this.setCooldown(clientId, this.options.churnCooldownMs, now);
      return { active: true, retryAfterMs: this.options.churnCooldownMs };
    }
    return { active: false, retryAfterMs: 0 };
  }

  getCooldown(clientId: string, now = Date.now()): number {
    const until = this.cooldowns.get(clientId);
    if (!until) return 0;
    if (until <= now) {
      this.cooldowns.delete(clientId);
      return 0;
    }
    return until - now;
  }

  prune(now = Date.now()): void {
    for (const [clientId, until] of this.cooldowns) {
      if (until <= now) this.cooldowns.delete(clientId);
    }

    for (const [clientId, timestamps] of this.skips) {
      const recent = timestamps.filter((time) => time > now - this.options.skipWindowMs);
      if (recent.length === 0) this.skips.delete(clientId);
      else this.skips.set(clientId, recent);
    }

    for (const [clientId, timestamps] of this.joins) {
      const recent = timestamps.filter((time) => time > now - this.options.churnWindowMs);
      if (recent.length === 0) this.joins.delete(clientId);
      else this.joins.set(clientId, recent);
    }

    for (const [clientId, reporters] of this.reports) {
      for (const [reporter, timestamp] of reporters) {
        if (timestamp < now - this.options.reportWindowMs) reporters.delete(reporter);
      }
      if (reporters.size === 0) this.reports.delete(clientId);
    }
  }

  private recordWindow(
    store: Map<string, number[]>,
    clientId: string,
    now: number,
    windowMs: number,
    threshold: number,
  ): boolean {
    const recent = (store.get(clientId) ?? []).filter((time) => time > now - windowMs);
    recent.push(now);
    if (recent.length > threshold) {
      store.set(clientId, []);
      return true;
    }
    store.set(clientId, recent);
    return false;
  }

  private setCooldown(clientId: string, durationMs: number, now: number): void {
    const until = now + durationMs;
    const existing = this.cooldowns.get(clientId) ?? 0;
    if (until > existing) this.cooldowns.set(clientId, until);
  }
}
