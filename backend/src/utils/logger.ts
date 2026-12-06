import type { LogLevel } from "../config";

const LEVEL_WEIGHT: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

type Meta = Record<string, unknown>;

export interface Logger {
  debug(message: string, meta?: Meta): void;
  info(message: string, meta?: Meta): void;
  warn(message: string, meta?: Meta): void;
  error(message: string, meta?: Meta): void;
  child(bindings: Meta): Logger;
}

function sanitizeMeta(meta: Meta | undefined): Meta | undefined {
  if (!meta) return undefined;
  const clean: Meta = {};
  for (const [key, value] of Object.entries(meta)) {
    if (value === undefined) continue;
    clean[key] = value;
  }
  return Object.keys(clean).length > 0 ? clean : undefined;
}

export function createLogger(level: LogLevel, bindings: Meta = {}): Logger {
  const threshold = LEVEL_WEIGHT[level];

  const write = (entryLevel: LogLevel, message: string, meta?: Meta) => {
    if (LEVEL_WEIGHT[entryLevel] < threshold) return;
    const line = JSON.stringify({
      time: new Date().toISOString(),
      level: entryLevel,
      msg: message,
      ...bindings,
      ...sanitizeMeta(meta),
    });
    if (entryLevel === "error") console.error(line);
    else if (entryLevel === "warn") console.warn(line);
    else console.log(line);
  };

  return {
    debug: (message, meta) => write("debug", message, meta),
    info: (message, meta) => write("info", message, meta),
    warn: (message, meta) => write("warn", message, meta),
    error: (message, meta) => write("error", message, meta),
    child: (extra) => createLogger(level, { ...bindings, ...extra }),
  };
}
