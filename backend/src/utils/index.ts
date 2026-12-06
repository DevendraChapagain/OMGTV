import { createHash } from "node:crypto";

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function hashIp(ip: string): string {
  return sha256(`omgtv:ip:${ip}`).slice(0, 32);
}

export function hashClientToken(token: string): string {
  return sha256(`omgtv:client:${token.toLowerCase()}`).slice(0, 40);
}

export function shortRef(value: string): string {
  return value.slice(0, 10);
}

const ADJECTIVES = [
  "Amber",
  "Brave",
  "Calm",
  "Clever",
  "Cosmic",
  "Curious",
  "Distant",
  "Gentle",
  "Golden",
  "Hidden",
  "Lively",
  "Lucky",
  "Mellow",
  "Midnight",
  "Neon",
  "Quiet",
  "Rapid",
  "Silent",
  "Silver",
  "Sunny",
  "Swift",
  "Velvet",
  "Wandering",
  "Wild",
] as const;

const NOUNS = [
  "Badger",
  "Comet",
  "Crane",
  "Dolphin",
  "Falcon",
  "Fern",
  "Fox",
  "Gecko",
  "Heron",
  "Koala",
  "Lantern",
  "Lynx",
  "Meadow",
  "Meteor",
  "Otter",
  "Owl",
  "Panda",
  "Pine",
  "River",
  "Sparrow",
  "Tiger",
  "Willow",
  "Wolf",
  "Wren",
] as const;

export function randomAlias(): string {
  const adjective = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  return `${adjective} ${noun}`;
}

export function normalizeCode(value: string | undefined): string | undefined {
  if (!value) return undefined;
  return value.trim().toLowerCase();
}
