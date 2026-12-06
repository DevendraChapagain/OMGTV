"use client";

import { useEffect, useState } from "react";

import { signalingApiUrl } from "@/lib/signaling";

const FALLBACK_ICE_SERVERS: RTCIceServer[] = [
  {
    urls: [
      "stun:stun.l.google.com:19302",
      "stun:stun.cloudflare.com:3478",
    ],
  },
];

interface CacheEntry {
  servers: RTCIceServer[];
  expiresAt: number;
}

let cache: CacheEntry | null = null;

async function loadIceServers(): Promise<RTCIceServer[]> {
  if (cache && cache.expiresAt > Date.now()) return cache.servers;

  const response = await fetch(signalingApiUrl("/rtc-config"), {
    cache: "no-store",
  });

  if (!response.ok) throw new Error(`ICE config request failed: ${response.status}`);

  const data: unknown = await response.json();
  if (
    typeof data !== "object" ||
    data === null ||
    !Array.isArray((data as { iceServers?: unknown }).iceServers)
  ) {
    throw new Error("Malformed ICE config");
  }

  const servers = (data as { iceServers: RTCIceServer[] }).iceServers.filter(
    (server) => server && Array.isArray(server.urls) && server.urls.length > 0,
  );

  if (servers.length === 0) throw new Error("No ICE servers returned");

  const ttlSeconds =
    typeof (data as { ttlSeconds?: unknown }).ttlSeconds === "number"
      ? (data as { ttlSeconds: number }).ttlSeconds
      : 3600;

  cache = {
    servers,
    expiresAt: Date.now() + Math.max(60, ttlSeconds * 0.8) * 1000,
  };

  return servers;
}

export function useIceServers(): RTCIceServer[] {
  const [servers, setServers] = useState<RTCIceServer[]>(FALLBACK_ICE_SERVERS);

  useEffect(() => {
    let active = true;

    loadIceServers()
      .then((loaded) => {
        if (active) setServers(loaded);
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, []);

  return servers;
}
