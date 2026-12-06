/**
 * Single source of truth for the backend origin used by the browser.
 *
 * NEXT_PUBLIC_SOCKET_URL - Socket.IO / WebSocket signaling origin
 * NEXT_PUBLIC_API_URL    - HTTP API origin (defaults to the socket origin)
 *
 * In production, leave them empty only when the backend is reverse-proxied
 * on the same origin as the web app (/socket.io and /rtc-config).
 */

const DEVELOPMENT_ORIGIN = "http://localhost:3001";

function normalize(value: string | undefined): string {
  return value?.trim().replace(/\/+$/, "") ?? "";
}

/** Origin of the Socket.IO signaling server. */
export function getSocketUrl(): string {
  const configured =
    normalize(process.env.NEXT_PUBLIC_SOCKET_URL) ||
    normalize(process.env.NEXT_PUBLIC_API_URL);
  if (configured) return configured;
  if (process.env.NODE_ENV === "development") return DEVELOPMENT_ORIGIN;
  return "";
}

/** Origin of the backend HTTP API. */
export function getApiUrl(): string {
  const configured =
    normalize(process.env.NEXT_PUBLIC_API_URL) ||
    normalize(process.env.NEXT_PUBLIC_SOCKET_URL);
  if (configured) return configured;
  if (process.env.NODE_ENV === "development") return DEVELOPMENT_ORIGIN;
  return "";
}

export function apiUrl(path: string): string {
  return `${getApiUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}
