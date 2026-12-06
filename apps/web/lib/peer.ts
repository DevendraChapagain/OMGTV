import type {
  MatchFilters,
  PeerLeftReason,
  PeerPublicInfo,
} from "@omgtv/shared/types";

import {
  COUNTRY_OPTIONS,
  GENDER_OPTIONS,
  LANGUAGE_OPTIONS,
  optionLabel,
} from "@/lib/options";

export function peerDetailLabels(peer: PeerPublicInfo): string[] {
  const labels: string[] = [];

  if (peer.gender) {
    labels.push(optionLabel(GENDER_OPTIONS, peer.gender) ?? peer.gender);
  }

  if (peer.language) {
    labels.push(
      optionLabel(LANGUAGE_OPTIONS, peer.language) ??
        peer.language.toUpperCase(),
    );
  }

  if (peer.country) {
    labels.push(
      optionLabel(COUNTRY_OPTIONS, peer.country) ?? peer.country.toUpperCase(),
    );
  }

  return labels;
}

export function filterLabels(filters: MatchFilters | undefined): string[] {
  const labels: string[] = [];
  if (!filters) return labels;

  if (filters.lookingFor) {
    const label = optionLabel(GENDER_OPTIONS, filters.lookingFor);
    labels.push(`Looking for ${label ? label.toLowerCase() : filters.lookingFor}`);
  }

  if (filters.language) {
    labels.push(
      optionLabel(LANGUAGE_OPTIONS, filters.language) ??
        filters.language.toUpperCase(),
    );
  }

  if (filters.country) {
    labels.push(
      optionLabel(COUNTRY_OPTIONS, filters.country) ??
        filters.country.toUpperCase(),
    );
  }

  return labels;
}

export function endReasonCopy(reason: PeerLeftReason | null): {
  title: string;
  description: string;
} {
  switch (reason) {
    case "skipped":
      return {
        title: "The stranger moved on",
        description: "They skipped to the next person. You can do the same.",
      };
    case "disconnected":
      return {
        title: "The stranger disconnected",
        description: "Their connection dropped. Find someone new when you're ready.",
      };
    case "timeout":
      return {
        title: "The connection timed out",
        description: "The other side stopped responding. Try another match.",
      };
    case "server_shutdown":
      return {
        title: "The server is restarting",
        description: "Your session ended. Reconnect in a moment to keep chatting.",
      };
    case "left":
      return {
        title: "This chat has ended",
        description: "The connection was closed. Find someone new when you're ready.",
      };
    default:
      return {
        title: "Chat ended",
        description: "Find someone new when you're ready.",
      };
  }
}
