import { randomUUID } from "node:crypto";
import type { Server as HttpServer } from "node:http";

import { Server } from "socket.io";
import type { Socket } from "socket.io";
import {
  chatMessageSchema,
  clientTokenSchema,
  gameEventSchema,
  iceCandidatePayloadSchema,
  joinQueueSchema,
  reportUserSchema,
  rtcAnswerSchema,
  rtcOfferSchema,
  typingSchema,
} from "@omgtv/shared/schemas";
import type {
  Ack,
  ClientToServerEvents,
  Gender,
  IceCandidatePayload,
  MatchFilters,
  Mode,
  PeerLeftReason,
  ServerToClientEvents,
  SessionDescriptionPayload,
} from "@omgtv/shared/types";

import { BlockStore } from "../services/blocks";
import type { ServerConfig } from "../config";
import type { Logger } from "../utils/logger";
import { MatchmakingQueue, type QueueEntry } from "../matching/matchmaking";
import type { ModerationService } from "../services/moderation";
import { RiskTracker } from "../services/risk";
import { SlidingWindowLimiter } from "../middleware/rate-limit";
import {
  hashClientToken,
  hashIp,
  normalizeCode,
  randomAlias,
  shortRef,
} from "../utils";

interface InterServerEvents {}

interface SocketData {
  clientId: string;
  ipKey: string;
}

type AppServer = Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

type AppSocket = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

interface SessionLimiters {
  queueJoin: SlidingWindowLimiter;
  leave: SlidingWindowLimiter;
  skip: SlidingWindowLimiter;
  block: SlidingWindowLimiter;
  report: SlidingWindowLimiter;
  chat: SlidingWindowLimiter;
  typing: SlidingWindowLimiter;
  game: SlidingWindowLimiter;
  rtcOffer: SlidingWindowLimiter;
  rtcAnswer: SlidingWindowLimiter;
  rtcIce: SlidingWindowLimiter;
}

interface Session {
  socketId: string;
  socket: AppSocket;
  clientId: string;
  ipKey: string;
  ip?: string;
  mode?: Mode;
  filters?: MatchFilters;
  queuedAt?: number;
  matchId?: string;
  lastSeen: number;
  limiters: SessionLimiters;
}

interface ActiveMatch {
  id: string;
  mode: Mode;
  a: string;
  b: string;
  createdAt: number;
}

const RATE_LIMIT_MESSAGE = "You're moving a little fast. Take a breath and try again.";
const BLOCK_TTL_MS = 24 * 60 * 60 * 1000;

export interface RealtimeServer {
  io: AppServer;
  getStats: () => {
    connections: number;
    activeMatches: number;
    queue: { video: number; text: number; total: number };
  };
  dispose: () => void;
}

export function createRealtimeServer(options: {
  httpServer: HttpServer;
  config: ServerConfig;
  logger: Logger;
  moderation: ModerationService;
}): RealtimeServer {
  const { httpServer, config, logger, moderation } = options;

  const sessions = new Map<string, Session>();
  const matches = new Map<string, ActiveMatch>();
  const activeConnectionsByIp = new Map<string, number>();
  const queue = new MatchmakingQueue();
  const blocks = new BlockStore();
  const risk = new RiskTracker();
  const connectionAttempts = new SlidingWindowLimiter(
    config.connectionRateLimitPerMinute,
    60_000,
  );

  const io: AppServer = new Server<
    ClientToServerEvents,
    ServerToClientEvents,
    InterServerEvents,
    SocketData
  >(httpServer, {
    cors: {
      origin: config.webOrigins.includes("*") ? true : config.webOrigins,
      methods: ["GET", "POST"],
    },
    allowRequest: (request, callback) => {
      const origin = request.headers.origin;
      const allowed =
        !origin ||
        config.webOrigins.includes("*") ||
        config.webOrigins.includes(origin);
      callback(null, allowed);
    },
    maxHttpBufferSize: 128 * 1024,
    pingInterval: 20_000,
    pingTimeout: 15_000,
    connectTimeout: 15_000,
    serveClient: false,
  });

  function getClientIp(socket: AppSocket): string {
    if (config.trustProxy) {
      const header = socket.handshake.headers["x-forwarded-for"];
      const raw = Array.isArray(header) ? header[0] : header;
      const first = raw?.split(",")[0]?.trim();
      if (first) return first;
    }
    return socket.handshake.address || "unknown";
  }

  io.use((socket, next) => {
    const token = clientTokenSchema.safeParse(
      (socket.handshake.auth as { clientToken?: unknown } | undefined)?.clientToken,
    );

    if (!token.success) {
      return next(connectionError("UNAUTHORIZED", "Unable to start a session."));
    }

    const ipKey = hashIp(getClientIp(socket));
    const attempt = connectionAttempts.check(ipKey);

    if (!attempt.allowed) {
      return next(
        connectionError(
          "RATE_LIMITED",
          "Too many connection attempts. Please wait a minute and try again.",
        ),
      );
    }

    if ((activeConnectionsByIp.get(ipKey) ?? 0) >= config.maxConnectionsPerIp) {
      return next(
        connectionError(
          "IP_LIMIT",
          "Too many active connections from this network. Close another tab and try again.",
        ),
      );
    }

    socket.data.clientId = hashClientToken(token.data);
    socket.data.ipKey = ipKey;
    next();
  });

  io.on("connection", (socket) => {
    const now = Date.now();
    const session: Session = {
      socketId: socket.id,
      socket,
      clientId: socket.data.clientId,
      ipKey: socket.data.ipKey,
      ip: getClientIp(socket),
      lastSeen: now,
      limiters: {
        queueJoin: new SlidingWindowLimiter(10, 60_000),
        leave: new SlidingWindowLimiter(20, 60_000),
        skip: new SlidingWindowLimiter(30, 60_000),
        block: new SlidingWindowLimiter(10, 60 * 60_000),
        report: new SlidingWindowLimiter(5, 60 * 60_000),
        chat: new SlidingWindowLimiter(20, 10_000),
        typing: new SlidingWindowLimiter(20, 10_000),
        game: new SlidingWindowLimiter(300, 10_000),
        rtcOffer: new SlidingWindowLimiter(20, 60_000),
        rtcAnswer: new SlidingWindowLimiter(20, 60_000),
        rtcIce: new SlidingWindowLimiter(300, 60_000),
      },
    };

    sessions.set(socket.id, session);
    activeConnectionsByIp.set(
      session.ipKey,
      (activeConnectionsByIp.get(session.ipKey) ?? 0) + 1,
    );

    logger.debug("socket connected", { ref: shortRef(session.clientId) });

    socket.on("session:heartbeat", () => {
      session.lastSeen = Date.now();
    });

    socket.on("queue:join", (payload, ack) => {
      session.lastSeen = Date.now();

      if (!takeRateLimit(session, session.limiters.queueJoin, ack)) return;

      const parsed = joinQueueSchema.safeParse(payload);
      if (!parsed.success) {
        return reply(ack, invalidPayload());
      }

      if (session.matchId) {
        return reply(
          ack,
          failure("ALREADY_MATCHED", "You're already connected to someone."),
        );
      }

      const cooldown = risk.getCooldown(session.clientId);
      if (cooldown > 0) {
        socket.emit("session:warning", {
          code: "COOLDOWN",
          message: cooldownMessage(cooldown),
          retryAfterMs: cooldown,
        });
        return reply(ack, failure("COOLDOWN", cooldownMessage(cooldown)));
      }

      const churn = risk.recordJoin(session.clientId);
      if (churn.active) {
        const message = cooldownMessage(churn.retryAfterMs);
        socket.emit("session:warning", {
          code: "ABUSE_WARNING",
          message,
          retryAfterMs: churn.retryAfterMs,
        });
        return reply(ack, failure("COOLDOWN", message));
      }

      if (!queue.isQueued(socket.id) && queue.totalSize >= config.maxQueueSize) {
        return reply(
          ack,
          failure("QUEUE_FULL", "The queue is full right now. Try again shortly."),
        );
      }

      const mode = parsed.data.mode;
      const filters = sanitizeFilters(parsed.data.filters);
      session.mode = mode;
      session.filters = filters;
      session.queuedAt = undefined;

      queue.remove(socket.id);

      const entry: QueueEntry = {
        sessionId: socket.id,
        clientId: session.clientId,
        mode,
        ...(filters ? { filters } : {}),
        ip: session.ip,
        enqueuedAt: Date.now(),
      };

      const isBlockedPair = (candidate: QueueEntry, waiting: QueueEntry) =>
        blocks.isBlocked(candidate.clientId, waiting.clientId);

      let result = queue.enqueue(entry, isBlockedPair);
      let guard = 0;

      while (result.status === "matched" && guard < 5) {
        const partnerSession = sessions.get(result.partner.sessionId);
        if (
          partnerSession &&
          partnerSession.socket.connected &&
          !partnerSession.matchId
        ) {
          break;
        }
        guard += 1;
        result = queue.enqueue(entry, isBlockedPair);
      }

      if (result.status === "matched") {
        const partnerSession = sessions.get(result.partner.sessionId);
        if (!partnerSession) {
          queue.remove(socket.id);
          return reply(
            ack,
            failure("UNAVAILABLE", "Couldn't complete that match. Please try again."),
          );
        }

        createMatch(session, partnerSession, mode);
        return reply(ack, { ok: true, data: { status: "matched" } });
      }

      session.queuedAt = Date.now();
      logger.debug("queued for matchmaking", { mode, ref: shortRef(session.clientId) });
      return reply(ack, { ok: true, data: { status: "queued" } });
    });

    socket.on("queue:leave", (ack) => {
      session.lastSeen = Date.now();
      if (!takeRateLimit(session, session.limiters.leave, ack)) return;
      queue.remove(socket.id);
      session.queuedAt = undefined;
      reply(ack, { ok: true, data: undefined });
    });

    socket.on("match:skip", (ack) => {
      session.lastSeen = Date.now();
      if (!takeRateLimit(session, session.limiters.skip, ack)) return;

      queue.remove(socket.id);
      session.queuedAt = undefined;

      const cooldown = risk.recordSkip(session.clientId);
      const match = activeMatchFor(session);

      if (match) {
        const partnerId = match.a === socket.id ? match.b : match.a;
        destroyMatch(match, [{ socketId: partnerId, reason: "skipped" }]);
      }

      if (cooldown.active) {
        socket.emit("session:warning", {
          code: "ABUSE_WARNING",
          message: cooldownMessage(cooldown.retryAfterMs),
          retryAfterMs: cooldown.retryAfterMs,
        });
      }

      reply(ack, { ok: true, data: undefined });
    });

    socket.on("match:leave", (ack) => {
      session.lastSeen = Date.now();
      if (!takeRateLimit(session, session.limiters.leave, ack)) return;

      queue.remove(socket.id);
      session.queuedAt = undefined;

      const match = activeMatchFor(session);
      if (match) {
        const partnerId = match.a === socket.id ? match.b : match.a;
        destroyMatch(match, [{ socketId: partnerId, reason: "left" }]);
      }

      reply(ack, { ok: true, data: undefined });
    });

    socket.on("match:block", (ack) => {
      session.lastSeen = Date.now();
      if (!takeRateLimit(session, session.limiters.block, ack)) return;

      const matchInfo = activeMatchFor(session);
      if (!matchInfo) {
        return reply(ack, failure("NO_MATCH", "There's no active chat to block."));
      }

      const partnerId = matchInfo.a === socket.id ? matchInfo.b : matchInfo.a;
      const partner = sessions.get(partnerId);

      if (partner) {
        blocks.block(session.clientId, partner.clientId, BLOCK_TTL_MS);
      }

      destroyMatch(matchInfo, [{ socketId: partnerId, reason: "left" }]);
      reply(ack, { ok: true, data: undefined });
    });

    socket.on("report:user", (payload, ack) => {
      session.lastSeen = Date.now();

      if (!takeRateLimit(session, session.limiters.report, ack)) return;

      const parsed = reportUserSchema.safeParse(payload);
      if (!parsed.success) {
        return reply(ack, invalidPayload());
      }

      const matchInfo = activeMatchFor(session);
      if (!matchInfo) {
        return reply(ack, failure("NO_MATCH", "There's no active chat to report."));
      }

      const partnerId = matchInfo.a === socket.id ? matchInfo.b : matchInfo.a;
      const partner = sessions.get(partnerId);

      if (!partner) {
        destroyMatch(matchInfo, []);
        return reply(ack, failure("NO_MATCH", "That chat has already ended."));
      }

      const details = parsed.data.details?.trim();

      void moderation
        .submit({
          mode: matchInfo.mode,
          reason: parsed.data.reason,
          ...(details ? { details } : {}),
          reporterRef: session.clientId,
          reportedRef: partner.clientId,
        })
        .then((result) => {
          logger.info("report stored", {
            reportId: result.id,
            persisted: result.persisted,
            mode: matchInfo.mode,
            reason: parsed.data.reason,
          });

          blocks.block(session.clientId, partner.clientId, BLOCK_TTL_MS);
          const cooldown = risk.recordReport(partner.clientId, session.clientId);
          if (cooldown.active) {
            partner.socket.emit("session:warning", {
              code: "ABUSE_WARNING",
              message:
                "New matches are paused for this session while recent safety reports are reviewed.",
              retryAfterMs: cooldown.retryAfterMs,
            });
          }

          destroyMatch(matchInfo, [{ socketId: partnerId, reason: "left" }]);
          reply(ack, { ok: true, data: { reportId: result.id } });
        })
        .catch((error: unknown) => {
          logger.error("Report submission failed", {
            error: error instanceof Error ? error.message : "unknown",
          });
          destroyMatch(matchInfo, [{ socketId: partnerId, reason: "left" }]);
          reply(
            ack,
            failure("UNAVAILABLE", "We couldn't save that report. Please try again."),
          );
        });
    });

    socket.on("chat:message", (payload, ack) => {
      session.lastSeen = Date.now();

      if (!takeRateLimit(session, session.limiters.chat, ack)) return;

      const parsed = chatMessageSchema.safeParse(payload);
      if (!parsed.success) {
        return reply(ack, invalidPayload());
      }

      const matchInfo = activeMatchFor(session);
      if (!matchInfo) {
        return reply(ack, failure("NO_MATCH", "You're not in an active chat."));
      }

      const partnerId = matchInfo.a === socket.id ? matchInfo.b : matchInfo.a;
      const partner = sessions.get(partnerId);
      if (!partner) {
        destroyMatch(matchInfo, []);
        return reply(ack, failure("NO_MATCH", "That chat has already ended."));
      }

      const message = {
        id: randomUUID(),
        text: parsed.data.text,
        timestamp: Date.now(),
      };

      partner.socket.emit("chat:message", message);
      reply(ack, { ok: true, data: message });
    });

    socket.on("chat:typing", (payload) => {
      session.lastSeen = Date.now();

      const parsed = typingSchema.safeParse(payload);
      if (!parsed.success) return;

      if (!session.limiters.typing.check(socket.id).allowed) return;

      const matchInfo = activeMatchFor(session);
      if (!matchInfo) return;

      const partnerId = matchInfo.a === socket.id ? matchInfo.b : matchInfo.a;
      sessions.get(partnerId)?.socket.emit("chat:typing", {
        typing: parsed.data.typing,
      });
    });

    socket.on("game:event", (payload) => {
      session.lastSeen = Date.now();

      if (!session.limiters.game.check(socket.id).allowed) return;

      const parsed = gameEventSchema.safeParse(payload);
      if (!parsed.success) return;

      const matchInfo = activeMatchFor(session);
      if (!matchInfo) return;

      const partnerId = matchInfo.a === socket.id ? matchInfo.b : matchInfo.a;
      sessions.get(partnerId)?.socket.emit("game:event", parsed.data);
    });

    socket.on("rtc:offer", (payload) => {
      session.lastSeen = Date.now();
      if (!session.limiters.rtcOffer.check(socket.id).allowed) {
        emitRateWarning(session);
        return;
      }
      const parsed = rtcOfferSchema.safeParse(payload);
      if (!parsed.success) return;
      forwardSignal(session, "rtc:offer", parsed.data);
    });

    socket.on("rtc:answer", (payload) => {
      session.lastSeen = Date.now();
      if (!session.limiters.rtcAnswer.check(socket.id).allowed) {
        emitRateWarning(session);
        return;
      }
      const parsed = rtcAnswerSchema.safeParse(payload);
      if (!parsed.success) return;
      forwardSignal(session, "rtc:answer", parsed.data);
    });

    socket.on("rtc:ice", (payload) => {
      session.lastSeen = Date.now();
      if (!session.limiters.rtcIce.check(socket.id).allowed) {
        emitRateWarning(session);
        return;
      }
      const parsed = iceCandidatePayloadSchema.safeParse(payload);
      if (!parsed.success) return;
      forwardSignal(session, "rtc:ice", parsed.data);
    });

    socket.on("disconnect", (reason) => {
      queue.remove(socket.id);

      const sessionEntry = sessions.get(socket.id);
      if (sessionEntry) {
        const matchInfo = activeMatchFor(sessionEntry);
        if (matchInfo) {
          const partnerId = matchInfo.a === socket.id ? matchInfo.b : matchInfo.a;
          destroyMatch(matchInfo, [{ socketId: partnerId, reason: "disconnected" }]);
        }

        const count = activeConnectionsByIp.get(sessionEntry.ipKey) ?? 0;
        if (count <= 1) activeConnectionsByIp.delete(sessionEntry.ipKey);
        else activeConnectionsByIp.set(sessionEntry.ipKey, count - 1);

        sessions.delete(socket.id);
      }

      logger.debug("socket disconnected", {
        ref: sessionEntry ? shortRef(sessionEntry.clientId) : undefined,
        reason,
      });
    });
  });

  function createMatch(joiner: Session, waiting: Session, mode: Mode): void {
    const match: ActiveMatch = {
      id: randomUUID(),
      mode,
      a: waiting.socketId,
      b: joiner.socketId,
      createdAt: Date.now(),
    };

    matches.set(match.id, match);
    joiner.matchId = match.id;
    waiting.matchId = match.id;
    joiner.queuedAt = undefined;
    waiting.queuedAt = undefined;

    const joinerAlias = randomAlias();
    const waitingAlias = randomAlias();

    waiting.socket.emit("match:found", {
      mode,
      initiator: true,
      peer: peerInfo(joinerAlias, joiner),
    });

    joiner.socket.emit("match:found", {
      mode,
      initiator: false,
      peer: peerInfo(waitingAlias, waiting),
    });

    logger.info("match created", {
      mode,
      ref: shortRef(joiner.clientId),
    });
  }

  function peerInfo(alias: string, session: Session) {
    return {
      alias,
      ...(session.filters?.language ? { language: session.filters.language } : {}),
      ...(session.filters?.country ? { country: session.filters.country } : {}),
      ...(session.filters?.gender ? { gender: session.filters.gender } : {}),
    };
  }

  function activeMatchFor(session: Session): ActiveMatch | undefined {
    if (!session.matchId) return undefined;
    return matches.get(session.matchId);
  }

  function destroyMatch(
    match: ActiveMatch,
    notifications: Array<{ socketId: string; reason: PeerLeftReason }>,
  ): void {
    if (!matches.has(match.id)) return;
    matches.delete(match.id);

    for (const socketId of [match.a, match.b]) {
      const session = sessions.get(socketId);
      if (session && session.matchId === match.id) {
        session.matchId = undefined;
      }
    }

    for (const notification of notifications) {
      sessions
        .get(notification.socketId)
        ?.socket.emit("peer:left", { reason: notification.reason });
    }
  }

  function forwardSignal(
    session: Session,
    event: "rtc:offer" | "rtc:answer" | "rtc:ice",
    payload: SessionDescriptionPayload | IceCandidatePayload,
  ): void {
    const matchInfo = activeMatchFor(session);
    if (!matchInfo || matchInfo.mode !== "video") return;

    const partnerId = matchInfo.a === session.socketId ? matchInfo.b : matchInfo.a;
    const partner = sessions.get(partnerId);
    if (!partner) return;

    if (event === "rtc:offer") {
      partner.socket.emit("rtc:offer", payload as SessionDescriptionPayload);
    } else if (event === "rtc:answer") {
      partner.socket.emit("rtc:answer", payload as SessionDescriptionPayload);
    } else {
      partner.socket.emit("rtc:ice", payload as IceCandidatePayload);
    }
  }

  function takeRateLimit(
    session: Session,
    limiter: SlidingWindowLimiter,
    ack: unknown,
  ): boolean {
    const result = limiter.check(session.socketId);
    if (result.allowed) return true;

    emitRateWarning(session, result.retryAfterMs);
    reply(ack, failure("RATE_LIMITED", RATE_LIMIT_MESSAGE));
    return false;
  }

  function emitRateWarning(session: Session, retryAfterMs?: number): void {
    session.socket.emit("session:warning", {
      code: "RATE_LIMITED",
      message: RATE_LIMIT_MESSAGE,
      ...(retryAfterMs ? { retryAfterMs } : {}),
    });
  }

  function cleanup(): void {
    const now = Date.now();

    for (const session of [...sessions.values()]) {
      if (now - session.lastSeen <= config.sessionStaleMs) continue;

      queue.remove(session.socketId);
      const matchInfo = activeMatchFor(session);
      if (matchInfo) {
        const partnerId =
          matchInfo.a === session.socketId ? matchInfo.b : matchInfo.a;
        destroyMatch(matchInfo, [{ socketId: partnerId, reason: "timeout" }]);
      }

      logger.warn("stale session cleaned up", {
        ref: shortRef(session.clientId),
      });
      session.socket.disconnect(true);
    }

    queue.prune((entry) => sessions.has(entry.sessionId));
    blocks.prune(now);
    risk.prune(now);
    connectionAttempts.prune(now);

    for (const session of sessions.values()) {
      for (const limiter of Object.values(session.limiters)) {
        limiter.prune(now);
      }
    }
  }

  const cleanupTimer = setInterval(cleanup, 20_000);
  cleanupTimer.unref();

  return {
    io,
    getStats: () => ({
      connections: sessions.size,
      activeMatches: matches.size,
      queue: {
        video: queue.size("video"),
        text: queue.size("text"),
        total: queue.totalSize,
      },
    }),
    dispose: () => {
      clearInterval(cleanupTimer);
    },
  };
}

function connectionError(code: string, message: string): Error {
  const error = new Error(message) as Error & { data?: { code: string } };
  error.data = { code };
  return error;
}

function failure(code: string, message: string): Ack<never> {
  return { ok: false, code, message };
}

function invalidPayload(): Ack<never> {
  return failure("INVALID_PAYLOAD", "That request wasn't valid.");
}

function reply<T>(ack: unknown, response: Ack<T>): void {
  if (typeof ack !== "function") return;
  try {
    (ack as (value: Ack<T>) => void)(response);
  } catch {
    void 0;
  }
}

function sanitizeFilters(filters: MatchFilters | undefined): MatchFilters | undefined {
  if (!filters) return undefined;

  const language = normalizeCode(filters.language);
  const country = normalizeCode(filters.country);
  const gender = normalizeGender(filters.gender);
  const lookingFor = normalizeGender(filters.lookingFor);

  if (!language && !country && !gender && !lookingFor) return undefined;

  return {
    ...(language ? { language } : {}),
    ...(country ? { country } : {}),
    ...(gender ? { gender } : {}),
    ...(lookingFor ? { lookingFor } : {}),
  };
}

function normalizeGender(value: string | undefined): Gender | undefined {
  return value === "male" || value === "female" || value === "other"
    ? value
    : undefined;
}

function cooldownMessage(retryAfterMs: number): string {
  const minutes = Math.max(1, Math.ceil(retryAfterMs / 60_000));
  return `For safety, new matches are paused for about ${minutes} minute${
    minutes === 1 ? "" : "s"
  }.`;
}
