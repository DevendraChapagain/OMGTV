"use client";

import { MessageCircle } from "lucide-react";
import type { PeerPublicInfo } from "@omgtv/shared/types";

import { ChatComposer } from "@/components/chat/chat-composer";
import { MessageList, PeerAvatar } from "@/components/chat/message-list";
import type { ChatMessageView, ChatPhase } from "@/hooks/use-random-chat";

export function VideoChatPanel({
  phase,
  peer,
  peerLabels,
  messages,
  peerTyping,
  onSend,
  onTyping,
}: {
  phase: ChatPhase;
  peer: PeerPublicInfo | null;
  peerLabels: string[];
  messages: ChatMessageView[];
  peerTyping: boolean;
  onSend: (text: string) => Promise<boolean>;
  onTyping: (typing: boolean) => void;
}) {
  const alias = peer?.alias ?? "Stranger";
  const active = phase === "matched";
  const ended = phase === "ended";

  return (
    <section
      aria-label="Chat"
      className="flex h-[28rem] flex-col overflow-hidden rounded-2xl border bg-card lg:h-[clamp(28rem,calc(100dvh-13rem),36rem)]"
    >
      <header className="flex min-h-14 items-center gap-3 border-b px-4 py-2.5">
        {peer ? (
          <PeerAvatar alias={alias} />
        ) : (
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground">
            <MessageCircle className="size-4" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">
            {active || ended ? alias : "Chat"}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {active
              ? peerLabels.length > 0
                ? peerLabels.join(" · ")
                : "Say hello"
              : ended
                ? "This chat has ended"
                : "Opens when you match"}
          </p>
        </div>
        <MessageCircle className="size-4 shrink-0 text-muted-foreground" />
      </header>

      {phase === "searching" ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <MessageCircle className="size-6 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium">Chat opens after you match</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Keep this tab open while we find someone.
          </p>
        </div>
      ) : (
        <>
          <MessageList
            compact
            messages={messages}
            peerAlias={alias}
            peerTyping={peerTyping}
            ended={ended}
          />
          {active ? (
            <ChatComposer
              compact
              disabled={false}
              placeholder="Type a message…"
              onSend={onSend}
              onTyping={onTyping}
            />
          ) : (
            <div className="border-t px-4 py-3 text-center text-xs text-muted-foreground">
              Find someone new to keep chatting.
            </div>
          )}
        </>
      )}
    </section>
  );
}
