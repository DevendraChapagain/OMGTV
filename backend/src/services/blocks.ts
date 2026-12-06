const MAX_BLOCK_ENTRIES = 50_000;

export class BlockStore {
  private readonly entries = new Map<string, number>();

  block(clientA: string, clientB: string, ttlMs: number, now = Date.now()): void {
    if (this.entries.size >= MAX_BLOCK_ENTRIES) this.prune(now);
    this.entries.set(this.key(clientA, clientB), now + ttlMs);
  }

  isBlocked(clientA: string, clientB: string, now = Date.now()): boolean {
    const until = this.entries.get(this.key(clientA, clientB));
    if (!until) return false;
    if (until <= now) {
      this.entries.delete(this.key(clientA, clientB));
      return false;
    }
    return true;
  }

  prune(now = Date.now()): void {
    for (const [key, until] of this.entries) {
      if (until <= now) this.entries.delete(key);
    }
  }

  get size(): number {
    return this.entries.size;
  }

  private key(clientA: string, clientB: string): string {
    return clientA < clientB ? `${clientA}:${clientB}` : `${clientB}:${clientA}`;
  }
}
