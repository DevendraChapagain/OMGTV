import { z } from "zod";

const logLevelSchema = z.enum(["debug", "info", "warn", "error"]);
export type LogLevel = z.infer<typeof logLevelSchema>;

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  HOST: z.string().default("0.0.0.0"),
  LOG_LEVEL: logLevelSchema.default("info"),
  WEB_ORIGINS: z.string().default("http://localhost:3000"),
  TRUST_PROXY: z
    .string()
    .optional()
    .transform((value) => value === "true" || value === "1"),
  STUN_URLS: z
    .string()
    .default("stun:stun.l.google.com:19302,stun:stun.cloudflare.com:3478"),
  TURN_URLS: z.string().optional(),
  TURN_USERNAME: z.string().optional(),
  TURN_CREDENTIAL: z.string().optional(),
  TURN_SECRET: z.string().optional(),
  TURN_TTL_SECONDS: z.coerce.number().int().min(300).max(86_400).default(3600),
  MODERATION_TOKEN: z.string().min(16).optional(),
  CONNECTION_RATE_LIMIT_PER_MINUTE: z.coerce.number().int().min(1).default(20),
  MAX_CONNECTIONS_PER_IP: z.coerce.number().int().min(1).default(5),
  SESSION_STALE_MS: z.coerce.number().int().min(30_000).default(90_000),
  MAX_QUEUE_SIZE: z.coerce.number().int().min(2).default(10_000),
  SUPABASE_URL: z.string().url().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
  SUPABASE_REPORTS_TABLE: z
    .string()
    .regex(/^[a-z_][a-z0-9_]*$/i)
    .default("reports"),
});

function splitUrls(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export interface ServerConfig {
  nodeEnv: "development" | "test" | "production";
  port: number;
  host: string;
  logLevel: LogLevel;
  webOrigins: string[];
  trustProxy: boolean;
  stunUrls: string[];
  turnUrls: string[];
  turnUsername?: string;
  turnCredential?: string;
  turnSecret?: string;
  turnTtlSeconds: number;
  moderationToken?: string;
  connectionRateLimitPerMinute: number;
  maxConnectionsPerIp: number;
  sessionStaleMs: number;
  maxQueueSize: number;
  supabase?: {
    url: string;
    serviceRoleKey: string;
    reportsTable: string;
  };
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): ServerConfig {
  const parsed = envSchema.safeParse(env);

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid environment configuration: ${issues}`);
  }

  const data = parsed.data;
  // Origins are compared exactly against the browser Origin header, which
  // never has a trailing slash. Trim one if it was pasted from a URL bar.
  const webOrigins = splitUrls(data.WEB_ORIGINS).map((origin) =>
    origin.replace(/\/+$/, ""),
  );

  if (webOrigins.length === 0) {
    throw new Error("WEB_ORIGINS must contain at least one origin");
  }

  if (Boolean(data.TURN_USERNAME) !== Boolean(data.TURN_CREDENTIAL)) {
    throw new Error("TURN_USERNAME and TURN_CREDENTIAL must be set together");
  }

  if (Boolean(data.SUPABASE_URL) !== Boolean(data.SUPABASE_SERVICE_ROLE_KEY)) {
    throw new Error(
      "SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set together",
    );
  }

  const config: ServerConfig = {
    nodeEnv: data.NODE_ENV,
    port: data.PORT,
    host: data.HOST,
    logLevel: data.LOG_LEVEL,
    webOrigins,
    trustProxy: data.TRUST_PROXY,
    stunUrls: splitUrls(data.STUN_URLS),
    turnUrls: splitUrls(data.TURN_URLS),
    turnTtlSeconds: data.TURN_TTL_SECONDS,
    connectionRateLimitPerMinute: data.CONNECTION_RATE_LIMIT_PER_MINUTE,
    maxConnectionsPerIp: data.MAX_CONNECTIONS_PER_IP,
    sessionStaleMs: data.SESSION_STALE_MS,
    maxQueueSize: data.MAX_QUEUE_SIZE,
  };

  if (data.TURN_USERNAME) config.turnUsername = data.TURN_USERNAME;
  if (data.TURN_CREDENTIAL) config.turnCredential = data.TURN_CREDENTIAL;
  if (data.TURN_SECRET) config.turnSecret = data.TURN_SECRET;
  if (data.MODERATION_TOKEN) config.moderationToken = data.MODERATION_TOKEN;

  if (data.SUPABASE_URL && data.SUPABASE_SERVICE_ROLE_KEY) {
    config.supabase = {
      url: data.SUPABASE_URL,
      serviceRoleKey: data.SUPABASE_SERVICE_ROLE_KEY,
      reportsTable: data.SUPABASE_REPORTS_TABLE,
    };
  }

  return config;
}
