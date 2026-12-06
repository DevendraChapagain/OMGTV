import { createHmac, randomBytes } from "node:crypto";

import type { ServerConfig } from "../config";

export interface IceServerConfig {
  urls: string[];
  username?: string;
  credential?: string;
}

export interface IceConfig {
  iceServers: IceServerConfig[];
  ttlSeconds?: number;
}

export function buildIceConfig(config: ServerConfig, now = Date.now()): IceConfig {
  const iceServers: IceServerConfig[] = [];

  if (config.stunUrls.length > 0) {
    iceServers.push({ urls: config.stunUrls });
  }

  if (config.turnUrls.length > 0) {
    if (config.turnSecret) {
      const ttlSeconds = config.turnTtlSeconds;
      const expiresAt = Math.floor(now / 1000) + ttlSeconds;
      const username = `${expiresAt}:omgtv-${randomBytes(6).toString("hex")}`;
      const credential = createHmac("sha1", config.turnSecret)
        .update(username)
        .digest("base64");

      iceServers.push({
        urls: config.turnUrls,
        username,
        credential,
      });

      return { iceServers, ttlSeconds };
    }

    if (config.turnUsername && config.turnCredential) {
      iceServers.push({
        urls: config.turnUrls,
        username: config.turnUsername,
        credential: config.turnCredential,
      });
    }
  }

  return { iceServers };
}
