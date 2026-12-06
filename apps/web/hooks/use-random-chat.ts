"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { io, type Socket } from "socket.io-client";
import { toast } from "sonner";
import type {
  Ack,
  ChatMessage,
  ClientToServerEvents,
  JoinQueuePayload,
  MatchFilters,
  Mode,
  PeerLeftReason,
  PeerPublicInfo,
  QueueJoinAckData,
  ReportAckData,
  ReportReason,
  ServerToClientEvents,
} from "@omgtv/shared/types";
import { LIMITS } from "@omgtv/shared/types";
import { matchFiltersSchema } from "@omgtv/shared/schemas";

import { getOrCreateClientToken } from "@/lib/client-token";
import { getSignalingUrl } from "@/lib/signaling";

const FILTERS_STORAGE_KEY = "omgtv:filters";
const FILTERS_EVENT = "omgtv:filters-change";

let cachedRaw: string | null | undefined = undefined;
let cachedFilters: MatchFilters | undefined = undefined;

function readStoredFilters(): MatchFilters | undefined {
  if (typeof window === "undefined") return undefined;

  let raw: string | null = null;
  try {
    raw = window.sessionStorage.getItem(FILTERS_STORAGE_KEY);
  } catch {
    raw = null;
  }

  if (raw === cachedRaw) return cachedFilters;
  cachedRaw = raw;

  if (!raw) {
    cachedFilters = undefined;
    return undefined;
  }

  try {
    const parsed = matchFiltersSchema.safeParse(JSON.parse(raw));
    cachedFilters = parsed.success ? parsed.data : undefined;
  } catch {
    cachedFilters = undefined;
  }
  return cachedFilters;
}

function getServerFilters(): MatchFilters | undefined {
  return undefined;
}

function subscribeFilters(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(FILTERS_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(FILTERS_EVENT, onChange);
  };
}

function writeStoredFilters(next: MatchFilters | undefined): void {
  if (typeof window === "undefined") return;
  try {
    if (!next || Object.keys(next).length === 0) {
      window.sessionStorage.removeItem(FILTERS_STORAGE_KEY);
    } else {
      window.sessionStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(next));
    }
    window.dispatchEvent(new Event(FILTERS_EVENT));
  } catch {
    void 0;
  }
}

export type AppSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

export type ChatPhase = "idle" | "searching" | "matched" | "ended";

export interface ChatMatch {
  mode: Mode;
  initiator: boolean;
  peer: PeerPublicInfo;
}

export interface ChatMessageView extends ChatMessage {
  direction: "sent" | "received";
}

export interface UseRandomChatResult {
  socket: AppSocket | null;
  connected: boolean;
  connecting: boolean;
  connectionError: string | null;
  phase: ChatPhase;
  match: ChatMatch | null;
  lastPeer: PeerPublicInfo | null;
  endReason: PeerLeftReason | null;
  messages: ChatMessageView[];
  peerTyping: boolean;
  filters: MatchFilters | undefined;
  setFilters: (filters: MatchFilters | undefined) => void;
  joinQueue: () => Promise<boolean>;
  cancelSearch: () => Promise<void>;
  findNext: () => Promise<boolean>;
  endChat: () => Promise<void>;
  sendMessage: (text: string) => Promise<boolean>;
  sendTyping: (typing: boolean) => void;
  report: (reason: ReportReason, details?: string) => Promise<boolean>;
  block: () => Promise<boolean>;
  reconnect: () => void;
}

const MAX_LOCAL_MESSAGES = 250;

export function useRandomChat({ mode }: { mode: Mode }): UseRandomChatResult {
  const socketRef = useRef<AppSocket | null>(null);
  const [socket, setSocket] = useState<AppSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(true);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [phase, setPhase] = useState<ChatPhase>("idle");
  const phaseRef = useRef<ChatPhase>("idle");
  const [match, setMatch] = useState<ChatMatch | null>(null);
  const matchRef = useRef<ChatMatch | null>(null);
  const [lastPeer, setLastPeer] = useState<PeerPublicInfo | null>(null);
  const [endReason, setEndReason] = useState<PeerLeftReason | null>(null);
  const [messages, setMessages] = useState<ChatMessageView[]>([]);
  const [peerTyping, setPeerTyping] = useState(false);
  const filters = useSyncExternalStore(
    subscribeFilters,
    readStoredFilters,
    getServerFilters,
  );
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hadConnectedRef = useRef(false);
  const lastErrorToastRef = useRef(0);

  const updatePhase = useCallback((next: ChatPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const updateMatch = useCallback((next: ChatMatch | null) => {
    matchRef.current = next;
    setMatch(next);
  }, []);

  const setFilters = useCallback((next: MatchFilters | undefined) => {
    writeStoredFilters(next);
  }, []);

  const clearTypingTimer = useCallback(() => {
    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    hadConnectedRef.current = false;

    const client = io(getSignalingUrl(), {
      autoConnect: false,
      transports: ["websocket", "polling"],
      tryAllTransports: true,
      auth: { clientToken: getOrCreateClientToken() },
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 500,
      reconnectionDelayMax: 5000,
      timeout: 15_000,
      withCredentials: false,
    });

    socketRef.current = client;

    const onConnect = () => {
      setSocket(client);
      setConnected(true);
      setConnecting(false);
      setConnectionError(null);
      if (hadConnectedRef.current) {
        toast.success("Reconnected.");
      }
      hadConnectedRef.current = true;
    };

    const onDisconnect = (reason: string) => {
      setConnected(false);

      if (reason === "io client disconnect") return;

      setConnecting(true);

      if (phaseRef.current === "searching" || phaseRef.current === "matched") {
        updatePhase("ended");
        updateMatch(null);
        setEndReason("disconnected");
        setPeerTyping(false);
        clearTypingTimer();
      }

      if (hadConnectedRef.current) {
        toast.error("Connection lost. Reconnecting…");
      }
    };

    const onConnectError = (error: Error) => {
      setConnecting(false);
      setConnectionError(error.message || "Could not reach the chat server.");

      const now = Date.now();
      if (now - lastErrorToastRef.current > 6_000) {
        lastErrorToastRef.current = now;
        toast.error(error.message || "Could not reach the chat server.");
      }
    };

    const onMatchFound = (payload: {
      mode: Mode;
      initiator: boolean;
      peer: PeerPublicInfo;
    }) => {
      updateMatch({
        mode: payload.mode,
        initiator: payload.initiator,
        peer: payload.peer,
      });
      setLastPeer(payload.peer);
      setEndReason(null);
      setPeerTyping(false);
      setMessages([]);
      clearTypingTimer();
      updatePhase("matched");
    };

    const onPeerLeft = (payload: { reason: PeerLeftReason }) => {
      setEndReason(payload.reason);
      setPeerTyping(false);
      clearTypingTimer();
      updateMatch(null);
      updatePhase("ended");
    };

    const onChatMessage = (message: ChatMessage) => {
      setMessages((previous) => [
        ...previous.slice(-(MAX_LOCAL_MESSAGES - 1)),
        { ...message, direction: "received" },
      ]);
    };

    const onChatTyping = (payload: { typing: boolean }) => {
      setPeerTyping(payload.typing);
      clearTypingTimer();

      if (payload.typing) {
        typingTimerRef.current = setTimeout(() => {
          setPeerTyping(false);
          typingTimerRef.current = null;
        }, 3_500);
      }
    };

    const onWarning = (warning: { message: string }) => {
      toast.warning(warning.message);
    };

    client.on("connect", onConnect);
    client.on("disconnect", onDisconnect);
    client.on("connect_error", onConnectError);
    client.on("match:found", onMatchFound);
    client.on("peer:left", onPeerLeft);
    client.on("chat:message", onChatMessage);
    client.on("chat:typing", onChatTyping);
    client.on("session:warning", onWarning);

    client.connect();

    const heartbeat = setInterval(() => {
      if (client.connected) client.emit("session:heartbeat");
    }, LIMITS.heartbeatIntervalMs);

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible" && client.connected) {
        client.emit("session:heartbeat");
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      clearInterval(heartbeat);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      clearTypingTimer();
      client.removeAllListeners();
      client.disconnect();
      socketRef.current = null;
      hadConnectedRef.current = false;
    };
  }, [clearTypingTimer, updateMatch, updatePhase]);

  const buildJoinPayload = useCallback((): JoinQueuePayload => {
    return {
      mode,
      ...(filters ? { filters } : {}),
    };
  }, [mode, filters]);

  const joinQueue = useCallback(async (): Promise<boolean> => {
    const client = socketRef.current;
    if (!client?.connected) {
      toast.error("You're not connected to the server yet.");
      return false;
    }

    setEndReason(null);
    setPeerTyping(false);
    updateMatch(null);
    setMessages([]);
    updatePhase("searching");

    const response = await emitWithAck<QueueJoinAckData>(
      client,
      "queue:join",
      buildJoinPayload(),
    );

    if (!response.ok) {
      updatePhase(phaseRef.current === "matched" ? "matched" : "idle");
      if (response.code !== "ALREADY_MATCHED") toast.error(response.message);
      return false;
    }

    if (phaseRef.current !== "matched") updatePhase("searching");
    return true;
  }, [buildJoinPayload, updateMatch, updatePhase]);

  const cancelSearch = useCallback(async (): Promise<void> => {
    const client = socketRef.current;
    if (client?.connected) {
      await emitWithAck(client, "queue:leave");
    }
    updatePhase("idle");
    setEndReason(null);
    setMessages([]);
    updateMatch(null);
    setPeerTyping(false);
  }, [updateMatch, updatePhase]);

  const findNext = useCallback(async (): Promise<boolean> => {
    const client = socketRef.current;
    if (!client?.connected) {
      toast.error("You're not connected to the server yet.");
      return false;
    }

    setEndReason(null);
    setPeerTyping(false);
    updateMatch(null);
    setLastPeer(null);
    setMessages([]);
    updatePhase("searching");

    await emitWithAck(client, "match:skip");

    const response = await emitWithAck<QueueJoinAckData>(
      client,
      "queue:join",
      buildJoinPayload(),
    );

    if (!response.ok) {
      updatePhase(phaseRef.current === "matched" ? "matched" : "idle");
      toast.error(response.message);
      return false;
    }

    if (phaseRef.current !== "matched") updatePhase("searching");
    return true;
  }, [buildJoinPayload, updateMatch, updatePhase]);

  const endChat = useCallback(async (): Promise<void> => {
    const client = socketRef.current;
    if (client?.connected) {
      await emitWithAck(client, matchRef.current ? "match:leave" : "queue:leave");
    }
    updateMatch(null);
    updatePhase("idle");
    setEndReason(null);
    setLastPeer(null);
    setMessages([]);
    setPeerTyping(false);
  }, [updateMatch, updatePhase]);

  const sendMessage = useCallback(async (text: string): Promise<boolean> => {
    const client = socketRef.current;
    const trimmed = text.trim();

    if (!client?.connected || phaseRef.current !== "matched") return false;
    if (!trimmed || trimmed.length > LIMITS.maxChatMessageLength) return false;

    const response = await emitWithAck<ChatMessage>(client, "chat:message", {
      text: trimmed,
    });

    if (!response.ok) {
      toast.error(response.message);
      return false;
    }

    setMessages((previous) => [
      ...previous.slice(-(MAX_LOCAL_MESSAGES - 1)),
      { ...response.data, direction: "sent" },
    ]);
    return true;
  }, []);

  const sendTyping = useCallback((typing: boolean): void => {
    const client = socketRef.current;
    if (!client?.connected || phaseRef.current !== "matched") return;
    client.emit("chat:typing", { typing });
  }, []);

  const report = useCallback(
    async (reason: ReportReason, details?: string): Promise<boolean> => {
      const client = socketRef.current;
      if (!client?.connected) {
        toast.error("You're not connected to the server.");
        return false;
      }

      const response = await emitWithAck<ReportAckData>(client, "report:user", {
        reason,
        ...(details ? { details } : {}),
      });

      if (!response.ok) {
        toast.error(response.message);
        return false;
      }

      updateMatch(null);
      updatePhase("ended");
      setEndReason("left");
      setPeerTyping(false);
      toast.success("Report submitted. This chat has ended.");
      return true;
    },
    [updateMatch, updatePhase],
  );

  const block = useCallback(async (): Promise<boolean> => {
    const client = socketRef.current;
    if (!client?.connected) {
      toast.error("You're not connected to the server.");
      return false;
    }

    const response = await emitWithAck(client, "match:block");
    if (!response.ok) {
      toast.error(response.message);
      return false;
    }

    updateMatch(null);
    updatePhase("ended");
    setEndReason("left");
    setPeerTyping(false);
    toast.success("Blocked. You won't be matched with them for now.");
    return true;
  }, [updateMatch, updatePhase]);

  const reconnect = useCallback(() => {
    const client = socketRef.current;
    if (!client) return;
    setConnecting(true);
    client.connect();
  }, []);

  return {
    socket,
    connected,
    connecting,
    connectionError,
    phase,
    match,
    lastPeer,
    endReason,
    messages,
    peerTyping,
    filters,
    setFilters,
    joinQueue,
    cancelSearch,
    findNext,
    endChat,
    sendMessage,
    sendTyping,
    report,
    block,
    reconnect,
  };
}

function emitWithAck<T>(
  socket: AppSocket,
  event: string,
  payload?: unknown,
): Promise<Ack<T>> {
  return new Promise((resolve) => {
    let settled = false;

    const finish = (response: Ack<T>) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(response);
    };

    const timer = setTimeout(() => {
      finish({
        ok: false,
        code: "TIMEOUT",
        message: "The server took too long to respond. Please try again.",
      });
    }, 10_000);

    const callback = (response: Ack<T>) => finish(response);
    const emit = socket.emit.bind(socket) as unknown as (
      name: string,
      ...args: unknown[]
    ) => void;

    try {
      if (payload === undefined) {
        emit(event, callback);
      } else {
        emit(event, payload, callback);
      }
    } catch {
      finish({
        ok: false,
        code: "SEND_FAILED",
        message: "Could not send that request. Check your connection.",
      });
    }
  });
}
