export const MODES = ["video", "text"] as const;
export type Mode = (typeof MODES)[number];

export const GENDERS = ["male", "female", "other"] as const;
export type Gender = (typeof GENDERS)[number];

export const REPORT_REASONS = [
  "nudity_or_sexual_content",
  "harassment_or_hate",
  "violence_or_threats",
  "spam_or_scam",
  "underage",
  "other",
] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export const PEER_LEFT_REASONS = [
  "skipped",
  "left",
  "disconnected",
  "timeout",
  "server_shutdown",
] as const;
export type PeerLeftReason = (typeof PEER_LEFT_REASONS)[number];

export const LIMITS = {
  maxChatMessageLength: 1000,
  maxReportDetailsLength: 500,
  maxSdpLength: 60_000,
  maxIceCandidateLength: 2_000,
  maxGameGuessLength: 200,
  maxGameWordLength: 40,
  heartbeatIntervalMs: 20_000,
} as const;

export const GAME_KINDS = [
  "tic-tac-toe",
  "rock-paper-scissors",
  "draw-and-guess",
  "would-you-rather",
] as const;
export type GameKind = (typeof GAME_KINDS)[number];

export const RPS_CHOICES = ["rock", "paper", "scissors"] as const;
export type RpsChoice = (typeof RPS_CHOICES)[number];

export interface DrawStroke {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  color: string;
  width: number;
}

export type GameControlEvent =
  | { type: "invite" }
  | { type: "accept" }
  | { type: "decline" }
  | { type: "leave" };

export type TicTacToeEvent =
  | GameControlEvent
  | { type: "move"; cell: number }
  | { type: "restart" };

export type RockPaperScissorsEvent =
  | GameControlEvent
  | { type: "pick"; round: number; choice: RpsChoice }
  | { type: "next-round"; round: number }
  | { type: "rematch" };

export type DrawAndGuessEvent =
  | GameControlEvent
  | { type: "stroke"; stroke: DrawStroke }
  | { type: "clear" }
  | { type: "guess"; id: string; text: string }
  | { type: "round-end"; word: string; winner: "guesser" | null }
  | { type: "next-round"; round: number };

export type WouldYouRatherEvent =
  | GameControlEvent
  | { type: "vote"; index: number; option: 0 | 1 }
  | { type: "next"; from: number };

export type GameEventPayload =
  | { game: "tic-tac-toe"; event: TicTacToeEvent }
  | { game: "rock-paper-scissors"; event: RockPaperScissorsEvent }
  | { game: "draw-and-guess"; event: DrawAndGuessEvent }
  | { game: "would-you-rather"; event: WouldYouRatherEvent };

export interface MatchFilters {
  language?: string;
  country?: string;
  gender?: Gender;
  lookingFor?: Gender;
  sameLan?: boolean;
}

export interface JoinQueuePayload {
  mode: Mode;
  filters?: MatchFilters;
}

export interface PeerPublicInfo {
  alias: string;
  language?: string;
  country?: string;
  gender?: Gender;
}

export interface MatchFoundPayload {
  mode: Mode;
  initiator: boolean;
  peer: PeerPublicInfo;
}

export interface PeerLeftPayload {
  reason: PeerLeftReason;
}

export interface ChatMessagePayload {
  text: string;
}

export interface ChatMessage {
  id: string;
  text: string;
  timestamp: number;
}

export interface TypingPayload {
  typing: boolean;
}

export interface ReportUserPayload {
  reason: ReportReason;
  details?: string;
}

export interface RtcSessionDescriptionInit {
  type: "offer" | "answer";
  sdp: string;
}

export interface SessionDescriptionPayload {
  description: RtcSessionDescriptionInit;
}

export interface RtcIceCandidateInit {
  candidate: string;
  sdpMid?: string | null;
  sdpMLineIndex?: number | null;
  usernameFragment?: string | null;
}

export interface IceCandidatePayload {
  candidate: RtcIceCandidateInit;
}

export interface SessionWarningPayload {
  code: "RATE_LIMITED" | "COOLDOWN" | "ABUSE_WARNING";
  message: string;
  retryAfterMs?: number;
}

export interface QueueJoinAckData {
  status: "queued" | "matched";
}

export interface ReportAckData {
  reportId: string;
}

export type AckSuccess<T = undefined> = {
  ok: true;
  data: T;
};

export type AckFailure = {
  ok: false;
  code: string;
  message: string;
};

export type Ack<T = undefined> = AckSuccess<T> | AckFailure;

type AckCallback<T = undefined> = (response: Ack<T>) => void;

export interface ClientToServerEvents {
  "queue:join": (payload: JoinQueuePayload, ack: AckCallback<QueueJoinAckData>) => void;
  "queue:leave": (ack: AckCallback) => void;
  "match:skip": (ack: AckCallback) => void;
  "match:leave": (ack: AckCallback) => void;
  "match:block": (ack: AckCallback) => void;
  "report:user": (payload: ReportUserPayload, ack: AckCallback<ReportAckData>) => void;
  "rtc:offer": (payload: SessionDescriptionPayload) => void;
  "rtc:answer": (payload: SessionDescriptionPayload) => void;
  "rtc:ice": (payload: IceCandidatePayload) => void;
  "chat:message": (payload: ChatMessagePayload, ack: AckCallback<ChatMessage>) => void;
  "chat:typing": (payload: TypingPayload) => void;
  "game:event": (payload: GameEventPayload) => void;
  "session:heartbeat": () => void;
}

export interface ServerToClientEvents {
  "match:found": (payload: MatchFoundPayload) => void;
  "peer:left": (payload: PeerLeftPayload) => void;
  "rtc:offer": (payload: SessionDescriptionPayload) => void;
  "rtc:answer": (payload: SessionDescriptionPayload) => void;
  "rtc:ice": (payload: IceCandidatePayload) => void;
  "chat:message": (payload: ChatMessage) => void;
  "chat:typing": (payload: TypingPayload) => void;
  "game:event": (payload: GameEventPayload) => void;
  "session:warning": (payload: SessionWarningPayload) => void;
}
