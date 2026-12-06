import { randomUUID } from "node:crypto";

import { io, type Socket } from "socket.io-client";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import type {
  Ack,
  ClientToServerEvents,
  GameEventPayload,
  JoinQueuePayload,
  MatchFoundPayload,
  PeerLeftPayload,
  QueueJoinAckData,
  ServerToClientEvents,
  SessionDescriptionPayload,
} from "@omgtv/shared/types";

import { createApp, type AppInstance } from "../src/app";
import type { ServerConfig } from "../src/config";

type ClientSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

let app: AppInstance;
let baseUrl: string;
let connectedClients: ClientSocket[] = [];

const config: ServerConfig = {
  nodeEnv: "test",
  port: 0,
  host: "127.0.0.1",
  logLevel: "error",
  webOrigins: ["http://localhost:3000"],
  trustProxy: false,
  stunUrls: ["stun:stun.l.google.com:19302"],
  turnUrls: [],
  turnTtlSeconds: 3600,
  moderationToken: "integration-test-moderation-token",
  connectionRateLimitPerMinute: 10_000,
  maxConnectionsPerIp: 1_000,
  sessionStaleMs: 90_000,
  maxQueueSize: 1_000,
};

beforeAll(async () => {
  app = createApp({ config });
  await new Promise<void>((resolve) => {
    app.httpServer.listen(0, "127.0.0.1", resolve);
  });
  const address = app.httpServer.address();
  if (!address || typeof address === "string") throw new Error("No test port");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterEach(async () => {
  for (const client of connectedClients) client.disconnect();
  connectedClients = [];
  await delay(75);
});

afterAll(async () => {
  await app.close();
});

describe("anonymous matchmaking and signaling", () => {
  it("matches two video users with exactly one initiator and relays SDP only to the match", async () => {
    const alice = await connectClient();
    const bob = await connectClient();
    const carol = await connectClient();

    const aliceMatch = waitForEvent<MatchFoundPayload>(alice, "match:found");
    const bobMatch = waitForEvent<MatchFoundPayload>(bob, "match:found");
    const carolSpy = spyOnEvent(carol, "rtc:offer");

    const aliceJoin = await joinQueue(alice, { mode: "video" });
    expect(aliceJoin).toMatchObject({ ok: true, data: { status: "queued" } });

    const bobJoin = await joinQueue(bob, { mode: "video" });
    expect(bobJoin).toMatchObject({ ok: true, data: { status: "matched" } });

    const [alicePayload, bobPayload] = await Promise.all([aliceMatch, bobMatch]);

    expect(alicePayload.initiator).toBe(true);
    expect(bobPayload.initiator).toBe(false);
    expect(alicePayload.peer.alias).not.toHaveLength(0);
    expect(bobPayload.peer.alias).not.toHaveLength(0);

    const offer = waitForEvent<SessionDescriptionPayload>(bob, "rtc:offer");
    alice.emit("rtc:offer", {
      description: { type: "offer", sdp: "v=0\r\nfake-test-sdp" },
    });

    const relayed = await offer;
    expect(relayed.description.sdp).toBe("v=0\r\nfake-test-sdp");
    await delay(100);
    expect(carolSpy.count).toBe(0);
  });

  it("matches compatible gender preferences and shares self-reported gender", async () => {
    const alice = await connectClient();
    const bob = await connectClient();

    const aliceMatch = waitForEvent<MatchFoundPayload>(alice, "match:found");
    const bobMatch = waitForEvent<MatchFoundPayload>(bob, "match:found");

    const aliceJoin = await joinQueue(alice, {
      mode: "video",
      filters: { gender: "male", lookingFor: "female" },
    });
    expect(aliceJoin).toMatchObject({ ok: true, data: { status: "queued" } });

    const bobJoin = await joinQueue(bob, {
      mode: "video",
      filters: { gender: "female", lookingFor: "male" },
    });
    expect(bobJoin).toMatchObject({ ok: true, data: { status: "matched" } });

    const [alicePayload, bobPayload] = await Promise.all([aliceMatch, bobMatch]);
    expect(alicePayload.peer.gender).toBe("female");
    expect(bobPayload.peer.gender).toBe("male");
  });

  it("relays chat messages during a video match", async () => {
    const alice = await connectClient();
    const bob = await connectClient();

    await matchPair(alice, bob, "video");

    const incoming = waitForEvent<{ text: string }>(bob, "chat:message");
    const ack = await request(alice, "chat:message", { text: "hello on video" });

    expect(ack.ok).toBe(true);
    expect((await incoming).text).toBe("hello on video");
  });

  it("relays game events only between matched peers and validates payloads", async () => {
    const alice = await connectClient();
    const bob = await connectClient();
    const carol = await connectClient();

    await matchPair(alice, bob, "text");

    const carolSpy = spyOnEvent(carol, "game:event");

    const invite = waitForEvent<{ game: string; event: { type: string } }>(
      bob,
      "game:event",
    );
    alice.emit("game:event", { game: "tic-tac-toe", event: { type: "invite" } });
    expect(await invite).toEqual({
      game: "tic-tac-toe",
      event: { type: "invite" },
    });

    const move = waitForEvent<{ game: string; event: { type: string; cell: number } }>(
      bob,
      "game:event",
    );
    alice.emit("game:event", { game: "tic-tac-toe", event: { type: "move", cell: 4 } });
    expect(await move).toMatchObject({ event: { type: "move", cell: 4 } });

    const bobSpy = spyOnEvent(bob, "game:event");
    alice.emit("game:event", { game: "tic-tac-toe", event: { type: "move", cell: 42 } });
    alice.emit("game:event", {
      game: "tic-tac-toe",
      event: { type: "dance" },
    } as unknown as GameEventPayload);
    await delay(150);
    expect(bobSpy.count).toBe(0);
    expect(carolSpy.count).toBe(0);
  });

  it("relays text messages with server timestamps and handles next stranger", async () => {
    const alice = await connectClient();
    const bob = await connectClient();
    const carol = await connectClient();

    await matchPair(alice, bob, "text");

    const incoming = waitForEvent<{ text: string; timestamp: number }>(
      bob,
      "chat:message",
    );
    const sendAck = await request<{
      id: string;
      text: string;
      timestamp: number;
    }>(alice, "chat:message", { text: "hello there" });

    expect(sendAck.ok).toBe(true);
    const message = await incoming;
    expect(message.text).toBe("hello there");
    expect(message.timestamp).toBeGreaterThan(0);

    const bobLeft = waitForEvent<PeerLeftPayload>(bob, "peer:left");
    const skipAck = await request(alice, "match:skip");
    expect(skipAck.ok).toBe(true);
    expect((await bobLeft).reason).toBe("skipped");

    const aliceRematch = waitForEvent<MatchFoundPayload>(alice, "match:found");
    const carolRematch = waitForEvent<MatchFoundPayload>(carol, "match:found");
    const carolJoin = await joinQueue(carol, { mode: "text" });
    expect(carolJoin).toMatchObject({ ok: true, data: { status: "queued" } });

    const aliceRequeue = await joinQueue(alice, { mode: "text" });
    expect(aliceRequeue).toMatchObject({ ok: true, data: { status: "matched" } });

    await Promise.all([aliceRematch, carolRematch]);
  });

  it("prevents blocked clients from being re-matched", async () => {
    const alice = await connectClient();
    const bob = await connectClient();
    const carol = await connectClient();

    await matchPair(alice, bob, "text");

    const bobLeft = waitForEvent<PeerLeftPayload>(bob, "peer:left");
    const blockAck = await request(alice, "match:block");
    expect(blockAck.ok).toBe(true);
    expect((await bobLeft).reason).toBe("left");

    const aliceSpy = spyOnEvent(alice, "match:found");
    const bobSpy = spyOnEvent(bob, "match:found");

    await joinQueue(alice, { mode: "text" });
    await joinQueue(bob, { mode: "text" });
    await delay(300);

    expect(aliceSpy.count).toBe(0);
    expect(bobSpy.count).toBe(0);

    const aliceMatch = waitForEvent<MatchFoundPayload>(alice, "match:found");
    const carolMatch = waitForEvent<MatchFoundPayload>(carol, "match:found");
    await joinQueue(carol, { mode: "text" });

    await Promise.all([aliceMatch, carolMatch]);
  });

  it("notifies the peer when someone disconnects", async () => {
    const alice = await connectClient();
    const bob = await connectClient();

    await matchPair(alice, bob, "text");

    const bobLeft = waitForEvent<PeerLeftPayload>(bob, "peer:left");
    alice.disconnect();

    expect((await bobLeft).reason).toBe("disconnected");
  });

  it("handles several simultaneous matchmaking requests without duplicates", async () => {
    const clients = await Promise.all([
      connectClient(),
      connectClient(),
      connectClient(),
      connectClient(),
    ]);

    const matches = clients.map((client) =>
      waitForEvent<MatchFoundPayload>(client, "match:found"),
    );

    const acks = await Promise.all(
      clients.map((client) => joinQueue(client, { mode: "text" })),
    );

    expect(acks.every((ack) => ack.ok)).toBe(true);

    const payloads = await Promise.all(matches);
    expect(payloads).toHaveLength(4);

    const aliases = payloads.map((payload) => payload.peer.alias);
    expect(new Set(aliases).size).toBe(4);
  });

  it("does not match two sockets that share the same client token", async () => {
    const token = randomUUID();
    const first = await connectClient(token);
    const second = await connectClient(token);

    const spy = spyOnEvent(first, "match:found");

    const [firstAck, secondAck] = await Promise.all([
      joinQueue(first, { mode: "video" }),
      joinQueue(second, { mode: "video" }),
    ]);

    expect(firstAck).toMatchObject({ ok: true, data: { status: "queued" } });
    expect(secondAck).toMatchObject({ ok: true, data: { status: "queued" } });

    await delay(200);
    expect(spy.count).toBe(0);
  });

  it("rejects oversized chat messages", async () => {
    const alice = await connectClient();
    const bob = await connectClient();
    await matchPair(alice, bob, "text");

    const ack = await request(alice, "chat:message", {
      text: "x".repeat(1_001),
    });

    expect(ack).toMatchObject({ ok: false, code: "INVALID_PAYLOAD" });
  });

  it("applies per-socket rate limits", async () => {
    const alice = await connectClient();

    const responses: Ack<QueueJoinAckData>[] = [];
    for (let index = 0; index < 12; index += 1) {
      responses.push(await joinQueue(alice, { mode: "video" }));
    }

    expect(
      responses.some(
        (response) => !response.ok && response.code === "RATE_LIMITED",
      ),
    ).toBe(true);
  });

  it("stores reports and exposes them through the token-protected moderation endpoint", async () => {
    const alice = await connectClient();
    const bob = await connectClient();
    await matchPair(alice, bob, "video");

    const bobLeft = waitForEvent<PeerLeftPayload>(bob, "peer:left");
    const ack = await request<{ reportId: string }>(alice, "report:user", {
      reason: "spam_or_scam",
      details: "integration-test-report",
    });

    expect(ack.ok).toBe(true);
    if (!ack.ok) throw new Error("Report failed");
    expect(ack.data.reportId).toBeTruthy();
    expect((await bobLeft).reason).toBe("left");

    const unauthorized = await fetch(`${baseUrl}/internal/reports`);
    expect(unauthorized.status).toBe(401);

    const authorized = await fetch(`${baseUrl}/internal/reports?limit=20`, {
      headers: { Authorization: `Bearer ${config.moderationToken}` },
    });
    expect(authorized.status).toBe(200);

    const body = (await authorized.json()) as {
      reports: Array<{ id: string; details?: string }>;
      persistence: string;
    };
    expect(body.persistence).toBe("memory");
    expect(body.reports.some((report) => report.id === ack.data.reportId)).toBe(
      true,
    );
  });

  it("rejects socket connections without a valid client token", async () => {
    const client = io(baseUrl, {
      transports: ["websocket"],
      reconnection: false,
      auth: {},
    });

    const error = await new Promise<Error>((resolve) => {
      client.on("connect_error", (err) => resolve(err));
      setTimeout(() => resolve(new Error("timeout")), 3_000);
    });

    client.disconnect();
    expect(error.message).not.toBe("timeout");
  });
});

async function connectClient(clientToken = randomUUID()): Promise<ClientSocket> {
  const client: ClientSocket = io(baseUrl, {
    transports: ["websocket"],
    forceNew: true,
    reconnection: false,
    auth: { clientToken },
  });

  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("connect timeout")), 4_000);
    client.once("connect", () => {
      clearTimeout(timer);
      resolve();
    });
    client.once("connect_error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
  });

  connectedClients.push(client);
  return client;
}

async function joinQueue(
  client: ClientSocket,
  payload: JoinQueuePayload,
): Promise<Ack<QueueJoinAckData>> {
  return request<QueueJoinAckData>(client, "queue:join", payload);
}

async function matchPair(
  first: ClientSocket,
  second: ClientSocket,
  mode: "video" | "text",
): Promise<void> {
  const firstMatch = waitForEvent<MatchFoundPayload>(first, "match:found");
  const secondMatch = waitForEvent<MatchFoundPayload>(second, "match:found");

  const firstJoin = await joinQueue(first, { mode });
  expect(firstJoin).toMatchObject({ ok: true, data: { status: "queued" } });

  const secondJoin = await joinQueue(second, { mode });
  expect(secondJoin).toMatchObject({ ok: true, data: { status: "matched" } });

  await Promise.all([firstMatch, secondMatch]);
}

function request<T>(
  socket: ClientSocket,
  event: string,
  payload?: unknown,
): Promise<Ack<T>> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${event} ack timeout`)), 4_000);
    const callback = (response: Ack<T>) => {
      clearTimeout(timer);
      resolve(response);
    };

    const emitter = socket as unknown as {
      emit: (name: string, ...args: unknown[]) => void;
    };

    if (payload === undefined) emitter.emit(event, callback);
    else emitter.emit(event, payload, callback);
  });
}

function waitForEvent<T>(socket: ClientSocket, event: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${event} event timeout`)), 5_000);
    const handler = (payload: T) => {
      clearTimeout(timer);
      resolve(payload);
    };
    (socket as unknown as { once: (name: string, cb: (payload: T) => void) => void }).once(
      event,
      handler,
    );
  });
}

function spyOnEvent(socket: ClientSocket, event: string) {
  const spy = { count: 0 };
  (socket as unknown as { on: (name: string, cb: () => void) => void }).on(event, () => {
    spy.count += 1;
  });
  return spy;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
