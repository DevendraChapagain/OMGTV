export function getSignalingUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SIGNALING_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  if (process.env.NODE_ENV === "development") return "http://localhost:4000";
  return "";
}

export function signalingApiUrl(path: string): string {
  return `${getSignalingUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}
