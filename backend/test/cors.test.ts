import { randomUUID } from "node:crypto";

import { io, type Socket } from "socket.io-client";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createApp, type AppInstance } from "../src/app";
import { loadConfig, type ServerConfig } from "../src/config";

const ALLOWED_ORIGIN = "https://omgtv-ten.vercel.app";
const BLOCKED_ORIGIN = "https://evil.example";

const config: ServerConfig = {
  nodeEnv: "test",
  port: 0,
  host: "127.0.0.1",
  logLevel: "error",
  webOrigins: [ALLOWED_ORIGIN],
  trustProxy: false,
  stunUrls: [],
  turnUrls: [],
  turnTtlSeconds: 3600,
  connectionRateLimitPerMinute: 10_000,
  maxConnectionsPerIp: 1_000,
  sessionStaleMs: 90_000,
  maxQueueSize: 1_000,
};

let app: AppInstance;
let baseUrl: string;

beforeAll(async () => {
  app = createApp({ config });
  await new Promise<void>((resolve) => {
    app.httpServer.listen(0, "127.0.0.1", resolve);
  });
  const address = app.httpServer.address();
  if (!address || typeof address === "string") throw new Error("No test port");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterAll(async () => {
  await app.close();
});

describe("production origin configuration", () => {
  it("normalizes a trailing slash in WEB_ORIGINS", () => {
    const loaded = loadConfig({ WEB_ORIGINS: `${ALLOWED_ORIGIN}/` });
    expect(loaded.webOrigins).toEqual([ALLOWED_ORIGIN]);
  });

  it("uses Render's PORT and binds all interfaces by default", () => {
    const loaded = loadConfig({ PORT: "10000" });
    expect(loaded.port).toBe(10_000);
    expect(loaded.host).toBe("0.0.0.0");
  });

  it("sets CORS headers only for allowed HTTP origins", async () => {
    const allowed = await fetch(`${baseUrl}/health`, {
      headers: { Origin: ALLOWED_ORIGIN },
    });
    expect(allowed.status).toBe(200);
    expect(allowed.headers.get("access-control-allow-origin")).toBe(
      ALLOWED_ORIGIN,
    );

    const blocked = await fetch(`${baseUrl}/health`, {
      headers: { Origin: BLOCKED_ORIGIN },
    });
    expect(blocked.status).toBe(200);
    expect(blocked.headers.get("access-control-allow-origin")).toBeNull();
  });

  it("accepts Socket.IO connections from the deployed frontend origin", async () => {
    const client = connect(ALLOWED_ORIGIN);
    await expect(waitForConnect(client)).resolves.toBeUndefined();
    client.disconnect();
  });

  it("rejects Socket.IO connections from unknown origins", async () => {
    const client = connect(BLOCKED_ORIGIN);
    await expect(waitForConnect(client)).rejects.toBeInstanceOf(Error);
    client.disconnect();
  });
});

function connect(origin: string): Socket {
  return io(baseUrl, {
    transports: ["polling"],
    forceNew: true,
    reconnection: false,
    auth: { clientToken: randomUUID() },
    extraHeaders: { Origin: origin },
  });
}

function waitForConnect(client: Socket): Promise<void> {
  return new Promise((resolve, reject) => {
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
}
