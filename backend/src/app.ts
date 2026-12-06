import { timingSafeEqual } from "node:crypto";
import { createServer, type Server as HttpServer } from "node:http";

import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import helmet from "helmet";

import type { ServerConfig } from "./config";
import { createLogger, type Logger } from "./utils/logger";
import { ModerationService } from "./services/moderation";
import { SlidingWindowLimiter } from "./middleware/rate-limit";
import { createRealtimeServer, type RealtimeServer } from "./sockets/realtime";
import { buildIceConfig } from "./webrtc/rtc";
import { hashIp } from "./utils";

export interface AppInstance {
  app: express.Express;
  httpServer: HttpServer;
  realtime: RealtimeServer;
  moderation: ModerationService;
  config: ServerConfig;
  logger: Logger;
  close: () => Promise<void>;
}

export interface CreateAppOptions {
  config: ServerConfig;
  logger?: Logger;
  moderation?: ModerationService;
}

export function createApp(options: CreateAppOptions): AppInstance {
  const { config } = options;
  const logger = options.logger ?? createLogger(config.logLevel);
  const moderation =
    options.moderation ?? new ModerationService(config, logger);

  const app = express();
  app.disable("x-powered-by");
  if (config.trustProxy) app.set("trust proxy", 1);

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );

  const allowedOrigins = config.webOrigins.includes("*")
    ? true
    : config.webOrigins;

  app.use(
    cors({
      origin: allowedOrigins,
      methods: ["GET", "OPTIONS"],
      maxAge: 600,
    }),
  );

  const httpServer = createServer(app);
  const realtime = createRealtimeServer({
    httpServer,
    config,
    logger,
    moderation,
  });

  const rtcConfigLimiter = new SlidingWindowLimiter(60, 60_000);
  const limiterPruneTimer = setInterval(() => {
    rtcConfigLimiter.prune();
  }, 60_000);
  limiterPruneTimer.unref();

  const healthHandler = (_request: Request, response: Response) => {
    response.set("Cache-Control", "no-store").json({
      status: "ok",
      uptimeSeconds: Math.round(process.uptime()),
      ...realtime.getStats(),
    });
  };

  app.get("/health", healthHandler);
  app.get("/healthz", healthHandler);

  app.get("/rtc-config", (request, response) => {
    const ipKey = hashIp(request.ip ?? "unknown");
    const limit = rtcConfigLimiter.check(ipKey);

    if (!limit.allowed) {
      response
        .status(429)
        .set("Retry-After", String(Math.ceil(limit.retryAfterMs / 1000)))
        .json({ error: "Too many requests" });
      return;
    }

    response.set("Cache-Control", "no-store").json(buildIceConfig(config));
  });

  app.get("/internal/reports", async (request, response) => {
    if (!config.moderationToken) {
      response.status(404).json({ error: "Not found" });
      return;
    }

    if (!isAuthorized(request, config.moderationToken)) {
      response.status(401).json({ error: "Unauthorized" });
      return;
    }

    const rawLimit = Number(request.query.limit);
    const limit = Number.isFinite(rawLimit)
      ? Math.min(Math.max(Math.trunc(rawLimit), 1), 200)
      : 50;

    const reports = await moderation.list(limit);
    response.set("Cache-Control", "no-store").json({
      reports,
      persistence: moderation.persistenceEnabled ? "supabase" : "memory",
    });
  });

  app.use((_request, response) => {
    response.status(404).json({ error: "Not found" });
  });

  app.use(
    (error: unknown, _request: Request, response: Response, _next: NextFunction) => {
      logger.error("Unhandled HTTP error", {
        error: error instanceof Error ? error.message : "unknown",
      });
      if (response.headersSent) return;
      response.status(500).json({ error: "Internal server error" });
    },
  );

  const close = async (): Promise<void> => {
    clearInterval(limiterPruneTimer);
    realtime.dispose();

    await new Promise<void>((resolve) => {
      realtime.io.close(() => resolve());
    });

    if (httpServer.listening) {
      await new Promise<void>((resolve) => {
        httpServer.close(() => resolve());
      });
    }
  };

  return { app, httpServer, realtime, moderation, config, logger, close };
}

function isAuthorized(request: Request, token: string): boolean {
  const header = request.headers.authorization;
  if (!header?.startsWith("Bearer ")) return false;

  const provided = Buffer.from(header.slice("Bearer ".length));
  const expected = Buffer.from(token);

  if (provided.length !== expected.length) return false;
  return timingSafeEqual(provided, expected);
}
