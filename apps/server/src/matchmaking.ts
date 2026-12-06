import type { MatchFilters, Mode } from "@omgtv/shared/types";

import { MODES } from "@omgtv/shared/types";

export interface QueueEntry {
  sessionId: string;
  clientId: string;
  mode: Mode;
  filters?: MatchFilters;
  ip?: string;
  enqueuedAt: number;
}

export type EnqueueResult =
  | { status: "queued" }
  | { status: "matched"; partner: QueueEntry };

export type PairPredicate = (candidate: QueueEntry, waiting: QueueEntry) => boolean;

export function filtersAreCompatible(
  a: Pick<QueueEntry, "filters" | "ip">,
  b: Pick<QueueEntry, "filters" | "ip">,
): boolean {
  for (const key of ["language", "country"] as const) {
    const left = a.filters?.[key];
    const right = b.filters?.[key];
    if ((left || right) && left !== right) return false;
  }

  const aLookingFor = a.filters?.lookingFor;
  const bLookingFor = b.filters?.lookingFor;
  if (aLookingFor && aLookingFor !== b.filters?.gender) return false;
  if (bLookingFor && bLookingFor !== a.filters?.gender) return false;

  if (a.filters?.sameLan || b.filters?.sameLan) {
    if (a.filters?.sameLan !== b.filters?.sameLan) return false;
    const aSubnet = lanSubnet(a.ip ?? "");
    const bSubnet = lanSubnet(b.ip ?? "");
    if (aSubnet !== bSubnet) return false;
  }

  return true;
}

function lanSubnet(ip: string): string {
  const parts = ip.trim().split(".");
  const last = parts.length >= 4 ? Number(parts[3]) : Number.NaN;
  if (Number.isNaN(last)) return "";
  return `${parts[0]}.${parts[1]}.${parts[2]}`;
}

export class MatchmakingQueue {
  private readonly queues = new Map<Mode, QueueEntry[]>(
    MODES.map((mode) => [mode, [] as QueueEntry[]]),
  );

  enqueue(entry: QueueEntry, isBlockedPair?: PairPredicate): EnqueueResult {
    this.remove(entry.sessionId);
    const queue = this.queues.get(entry.mode);
    if (!queue) return { status: "queued" };

    const index = queue.findIndex((waiting) => {
      if (waiting.sessionId === entry.sessionId) return false;
      if (waiting.clientId === entry.clientId) return false;
      if (waiting.mode !== entry.mode) return false;
      if (!filtersAreCompatible(entry, waiting)) return false;
      if (isBlockedPair?.(entry, waiting)) return false;
      return true;
    });

    if (index !== -1) {
      const [partner] = queue.splice(index, 1);
      if (partner) return { status: "matched", partner };
    }

    queue.push(entry);
    return { status: "queued" };
  }

  remove(sessionId: string): QueueEntry | undefined {
    for (const queue of this.queues.values()) {
      const index = queue.findIndex((entry) => entry.sessionId === sessionId);
      if (index !== -1) {
        const [removed] = queue.splice(index, 1);
        return removed;
      }
    }
    return undefined;
  }

  isQueued(sessionId: string): boolean {
    for (const queue of this.queues.values()) {
      if (queue.some((entry) => entry.sessionId === sessionId)) return true;
    }
    return false;
  }

  prune(predicate: (entry: QueueEntry) => boolean): void {
    for (const [mode, queue] of this.queues) {
      this.queues.set(
        mode,
        queue.filter((entry) => predicate(entry)),
      );
    }
  }

  size(mode: Mode): number {
    return this.queues.get(mode)?.length ?? 0;
  }

  get totalSize(): number {
    let total = 0;
    for (const queue of this.queues.values()) total += queue.length;
    return total;
  }

  drain(): QueueEntry[] {
    const drained: QueueEntry[] = [];
    for (const [mode, queue] of this.queues) {
      drained.push(...queue);
      this.queues.set(mode, []);
    }
    return drained;
  }
}
