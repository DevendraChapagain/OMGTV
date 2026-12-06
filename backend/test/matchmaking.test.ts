import { describe, expect, it } from "vitest";

import {
  filtersAreCompatible,
  MatchmakingQueue,
  type QueueEntry,
} from "../src/matching/matchmaking";

function entry(
  sessionId: string,
  options: {
    mode?: "video" | "text";
    clientId?: string;
    language?: string;
    country?: string;
    gender?: "male" | "female" | "other";
    lookingFor?: "male" | "female" | "other";
  } = {},
): QueueEntry {
  const filters =
    options.language ||
    options.country ||
    options.gender ||
    options.lookingFor
      ? {
          ...(options.language ? { language: options.language } : {}),
          ...(options.country ? { country: options.country } : {}),
          ...(options.gender ? { gender: options.gender } : {}),
          ...(options.lookingFor ? { lookingFor: options.lookingFor } : {}),
        }
      : undefined;

  return {
    sessionId,
    clientId: options.clientId ?? `client-${sessionId}`,
    mode: options.mode ?? "video",
    ...(filters ? { filters } : {}),
    enqueuedAt: Date.now(),
  };
}

describe("filtersAreCompatible", () => {
  it("allows matches when neither side set a filter", () => {
    expect(filtersAreCompatible(entry("a"), entry("b"))).toBe(true);
  });

  it("requires both sides to select the same language", () => {
    expect(
      filtersAreCompatible(entry("a", { language: "en" }), entry("b", { language: "en" })),
    ).toBe(true);
    expect(
      filtersAreCompatible(entry("a", { language: "en" }), entry("b", { language: "fr" })),
    ).toBe(false);
    expect(
      filtersAreCompatible(entry("a", { language: "en" }), entry("b")),
    ).toBe(false);
  });

  it("requires both sides to select the same country", () => {
    expect(
      filtersAreCompatible(entry("a", { country: "us" }), entry("b", { country: "us" })),
    ).toBe(true);
    expect(
      filtersAreCompatible(entry("a", { country: "us" }), entry("b")),
    ).toBe(false);
  });

  it("matches gender preferences only when both sides fit", () => {
    expect(
      filtersAreCompatible(
        entry("a", { gender: "male", lookingFor: "female" }),
        entry("b", { gender: "female", lookingFor: "male" }),
      ),
    ).toBe(true);

    expect(
      filtersAreCompatible(
        entry("a", { gender: "male", lookingFor: "female" }),
        entry("b", { gender: "female" }),
      ),
    ).toBe(true);

    expect(
      filtersAreCompatible(
        entry("a", { lookingFor: "female" }),
        entry("b", { gender: "male" }),
      ),
    ).toBe(false);

    expect(
      filtersAreCompatible(
        entry("a", { gender: "male", lookingFor: "female" }),
        entry("b", { gender: "female", lookingFor: "female" }),
      ),
    ).toBe(false);
  });
});

describe("MatchmakingQueue", () => {
  it("pairs the new arrival with the oldest compatible waiter", () => {
    const queue = new MatchmakingQueue();
    expect(queue.enqueue(entry("a", { language: "en" })).status).toBe("queued");
    expect(queue.enqueue(entry("b", { language: "fr" })).status).toBe("queued");

    const result = queue.enqueue(entry("c", { language: "en" }));

    expect(result.status).toBe("matched");
    if (result.status === "matched") {
      expect(result.partner.sessionId).toBe("a");
    }
    expect(queue.size("video")).toBe(1);
  });

  it("never matches a session with itself or the same client", () => {
    const queue = new MatchmakingQueue();
    queue.enqueue(entry("a"));

    expect(queue.enqueue(entry("a")).status).toBe("queued");
    expect(queue.totalSize).toBe(1);

    expect(queue.enqueue(entry("a-second-tab", { clientId: "client-a" })).status).toBe(
      "queued",
    );
    expect(queue.totalSize).toBe(2);
  });

  it("keeps incompatible waiters queued", () => {
    const queue = new MatchmakingQueue();
    queue.enqueue(entry("a", { language: "en" }));
    queue.enqueue(entry("b", { language: "fr" }));

    expect(queue.totalSize).toBe(2);

    const result = queue.enqueue(entry("c", { language: "fr" }));
    expect(result.status).toBe("matched");
    if (result.status === "matched") {
      expect(result.partner.sessionId).toBe("b");
    }
  });

  it("does not match across modes", () => {
    const queue = new MatchmakingQueue();
    queue.enqueue(entry("a", { mode: "video" }));

    expect(queue.enqueue(entry("b", { mode: "text" })).status).toBe("queued");
    expect(queue.size("video")).toBe(1);
    expect(queue.size("text")).toBe(1);
  });

  it("honours the block predicate", () => {
    const queue = new MatchmakingQueue();
    queue.enqueue(entry("a"));

    const result = queue.enqueue(entry("b"), (candidate, waiting) => {
      return candidate.sessionId === "b" && waiting.sessionId === "a";
    });

    expect(result.status).toBe("queued");
    expect(queue.totalSize).toBe(2);
  });

  it("removes queued entries", () => {
    const queue = new MatchmakingQueue();
    queue.enqueue(entry("a"));
    queue.remove("a");

    expect(queue.isQueued("a")).toBe(false);
    expect(queue.totalSize).toBe(0);
  });

  it("drains all queues", () => {
    const queue = new MatchmakingQueue();
    queue.enqueue(entry("a"));
    queue.enqueue(entry("b", { mode: "text" }));

    const drained = queue.drain();

    expect(drained).toHaveLength(2);
    expect(queue.totalSize).toBe(0);
  });
});