import { createApp } from "./app";
import { loadConfig, type ServerConfig } from "./config";
import { loadEnv } from "./load-env";
import { createLogger } from "./utils/logger";

// Load backend/.env (if present) before reading configuration. Existing
// process.env values - Render, Docker, shell - always take precedence.
loadEnv();

function main(): void {
  let config: ServerConfig;
  try {
    config = loadConfig();
  } catch (error) {
    console.error(
      error instanceof Error ? error.message : "Invalid configuration",
    );
    process.exit(1);
  }

  const logger = createLogger(config.logLevel);
  const app = createApp({ config, logger });

  if (config.turnUrls.length === 0) {
    logger.warn(
      "No TURN server configured. Video may fail on restrictive networks; set TURN_URLS for production.",
    );
  }

  if (!config.supabase) {
    logger.warn(
      "Supabase is not configured. Abuse reports will be kept in memory only and lost on restart.",
    );
  }

  if (!config.moderationToken) {
    logger.warn(
      "MODERATION_TOKEN is not set. The internal reports endpoint is disabled.",
    );
  }

  const httpServer = app.httpServer.listen(config.port, config.host, () => {
    logger.info("signaling server listening", {
      port: config.port,
      host: config.host,
      env: config.nodeEnv,
      origins: config.webOrigins,
    });
  });

  httpServer.on("error", (error) => {
    logger.error("HTTP server error", { error: error.message });
    process.exitCode = 1;
  });

  let shuttingDown = false;

  const shutdown = async (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info("shutting down", { signal });

    const forceTimer = setTimeout(() => {
      logger.error("Graceful shutdown timed out");
      process.exit(1);
    }, 10_000);
    forceTimer.unref();

    try {
      for (const socket of app.realtime.io.sockets.sockets.values()) {
        socket.emit("peer:left", { reason: "server_shutdown" });
      }
      await app.close();
      clearTimeout(forceTimer);
      process.exit(0);
    } catch (error) {
      logger.error("Shutdown failed", {
        error: error instanceof Error ? error.message : "unknown",
      });
      process.exit(1);
    }
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

main();
