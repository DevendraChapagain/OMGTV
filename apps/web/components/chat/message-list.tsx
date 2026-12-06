"use client";

import { useEffect, useRef } from "react";
import { MessageCircle } from "lucide-react";

import type { ChatMessageView } from "@/hooks/use-random-chat";
import { formatClockTime, initialForAlias } from "@/lib/format";
import { cn } from "@/lib/utils";

export function MessageList({
  messages,
  peerAlias,
  peerTyping,
  ended = false,
  compact = false,
}: {
  messages: ChatMessageView[];
  peerAlias: string;
  peerTyping: boolean;
  ended?: boolean;
  compact?: boolean;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;
    element.scrollTo({ top: element.scrollHeight, behavior: "smooth" });
  }, [messages, peerTyping]);

  return (
    <div
      ref={scrollRef}
      role="log"
      aria-live="polite"
      aria-relevant="additions"
      className={cn(
        "chat-scroll flex-1 overflow-y-auto",
        compact ? "px-3 py-3" : "px-4 py-5 sm:px-5",
      )}
    >
      <div
        className={cn(
          "mx-auto flex w-full flex-col gap-3",
          !compact && "max-w-2xl",
        )}
      >
        {!compact && (
          <div className="mb-1 flex justify-center">
            <p className="rounded-full border bg-secondary/60 px-3 py-1 text-center text-[11px] text-muted-foreground">
              {ended
                ? `This chat with ${peerAlias} has ended. Messages are not stored.`
                : `You're chatting with ${peerAlias}. Messages disappear when the chat ends.`}
            </p>
          </div>
        )}

        {messages.length === 0 && !peerTyping && (
          <div
            className={cn(
              "flex flex-col items-center justify-center text-center",
              compact ? "py-8" : "py-14",
            )}
          >
            <span className="flex size-12 items-center justify-center rounded-2xl border bg-background text-muted-foreground">
              <MessageCircle className="size-5" />
            </span>
            {ended ? (
              <>
                <p className="mt-3 text-sm font-medium">No messages exchanged</p>
                <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                  The conversation ended before anyone said hello.
                </p>
              </>
            ) : (
              <>
                <p className="mt-3 text-sm font-medium">
                  You&apos;re connected with {peerAlias}.
                </p>
                <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                  Say hello. Don&apos;t share personal information with
                  strangers.
                </p>
              </>
            )}
          </div>
        )}

        {messages.map((message) => {
          const own = message.direction === "sent";
          return (
            <div
              key={message.id}
              className={cn("flex w-full", own ? "justify-end" : "justify-start")}
            >
              <div
                className={cn(
                  "flex max-w-[82%] flex-col gap-1 sm:max-w-[75%]",
                  own ? "items-end" : "items-start",
                )}
              >
                <div
                  className={cn(
                    "rounded-2xl px-3.5 py-2 text-sm leading-relaxed break-words whitespace-pre-wrap",
                    own
                      ? "rounded-br-md bg-primary text-primary-foreground"
                      : "rounded-bl-md bg-secondary text-secondary-foreground",
                  )}
                >
                  {message.text}
                </div>
                <time
                  dateTime={new Date(message.timestamp).toISOString()}
                  className="px-1 text-[10px] tabular-nums text-muted-foreground"
                >
                  {formatClockTime(message.timestamp)}
                </time>
              </div>
            </div>
          );
        })}

        {peerTyping && (
          <div className="flex justify-start">
            <div className="flex items-center gap-2 rounded-2xl rounded-bl-md bg-secondary px-3.5 py-2.5">
              <span className="flex items-center gap-1">
                <span className="typing-dot size-1.5 rounded-full bg-muted-foreground" />
                <span className="typing-dot size-1.5 rounded-full bg-muted-foreground" />
                <span className="typing-dot size-1.5 rounded-full bg-muted-foreground" />
              </span>
              <span className="text-xs text-muted-foreground">
                {peerAlias} is typing
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function PeerAvatar({
  alias,
  className,
}: {
  alias: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground",
        className,
      )}
      aria-hidden="true"
    >
      {initialForAlias(alias)}
    </span>
  );
}
