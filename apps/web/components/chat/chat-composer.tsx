"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, SendHorizonal, Smile } from "lucide-react";
import { LIMITS } from "@omgtv/shared/types";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const EMOJIS = [
  "😀",
  "😃",
  "😄",
  "😁",
  "😆",
  "😅",
  "😂",
  "🤣",
  "😊",
  "😇",
  "🙂",
  "😉",
  "😍",
  "🥰",
  "😘",
  "😎",
  "🤔",
  "😐",
  "😴",
  "😢",
  "😭",
  "😡",
  "😤",
  "👍",
  "👎",
  "👏",
  "🙌",
  "🤝",
  "🙏",
  "💪",
  "❤️",
  "🧡",
  "💛",
  "💚",
  "💙",
  "💜",
  "💔",
  "✨",
  "🎉",
  "🔥",
  "👋",
  "✌️",
  "🤞",
  "👌",
  "🤗",
  "🤩",
  "😌",
  "😔",
];

export function ChatComposer({
  disabled,
  placeholder,
  onSend,
  onTyping,
  compact = false,
}: {
  disabled: boolean;
  placeholder: string;
  onSend: (text: string) => Promise<boolean>;
  onTyping: (typing: boolean) => void;
  compact?: boolean;
}) {
  const [value, setValue] = useState("");
  const [sending, setSending] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const typingActiveRef = useRef(false);
  const typingStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTypingSentRef = useRef(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const emojiContainerRef = useRef<HTMLDivElement>(null);

  const stopTyping = () => {
    if (typingStopTimerRef.current) {
      clearTimeout(typingStopTimerRef.current);
      typingStopTimerRef.current = null;
    }
    if (typingActiveRef.current) {
      typingActiveRef.current = false;
      onTyping(false);
    }
  };

  useEffect(() => {
    return () => {
      if (typingStopTimerRef.current) clearTimeout(typingStopTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!emojiOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!emojiContainerRef.current?.contains(event.target as Node)) {
        setEmojiOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setEmojiOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [emojiOpen]);

  const handleChange = (next: string, timestamp: number) => {
    setValue(next);

    if (!next.trim()) {
      stopTyping();
      return;
    }

    if (!typingActiveRef.current || timestamp - lastTypingSentRef.current > 2_000) {
      typingActiveRef.current = true;
      lastTypingSentRef.current = timestamp;
      onTyping(true);
    }

    if (typingStopTimerRef.current) clearTimeout(typingStopTimerRef.current);
    typingStopTimerRef.current = setTimeout(() => {
      stopTyping();
    }, 2_500);
  };

  const insertEmoji = (emoji: string, timestamp: number) => {
    const textarea = textareaRef.current;
    const start = textarea?.selectionStart ?? value.length;
    const end = textarea?.selectionEnd ?? value.length;
    const next = (
      value.slice(0, start) +
      emoji +
      value.slice(end)
    ).slice(0, LIMITS.maxChatMessageLength);
    const cursor = Math.min(start + emoji.length, next.length);

    handleChange(next, timestamp);

    requestAnimationFrame(() => {
      textarea?.focus();
      textarea?.setSelectionRange(cursor, cursor);
    });
  };

  const submit = async () => {
    const trimmed = value.trim();
    if (!trimmed || disabled || sending) return;

    setSending(true);
    const ok = await onSend(trimmed);
    setSending(false);

    if (ok) {
      setValue("");
      setEmojiOpen(false);
      stopTyping();
      lastTypingSentRef.current = 0;
    }
  };

  const remaining = LIMITS.maxChatMessageLength - value.length;

  return (
    <div className={cn("border-t bg-card", compact ? "p-3" : "p-3 sm:p-4")}>
      <div className={cn("mx-auto w-full", !compact && "max-w-2xl")}>
        <div className="flex items-end gap-2">
          <div ref={emojiContainerRef} className="relative flex-1">
            <Textarea
              ref={textareaRef}
              value={value}
              onChange={(event) =>
                handleChange(event.target.value, event.timeStamp)
              }
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void submit();
                }
                if (event.key === "Escape") setEmojiOpen(false);
              }}
              onBlur={stopTyping}
              maxLength={LIMITS.maxChatMessageLength}
              placeholder={placeholder}
              disabled={disabled}
              rows={1}
              className={cn(
                "max-h-32 min-h-11 resize-none rounded-xl py-3 pr-14 pl-11",
                disabled && "bg-secondary/50",
              )}
              aria-label="Message"
            />

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute bottom-1 left-1 size-9 rounded-lg text-muted-foreground"
              onClick={() => setEmojiOpen((open) => !open)}
              disabled={disabled}
              aria-label="Insert emoji"
              aria-expanded={emojiOpen}
            >
              <Smile className="size-4" />
            </Button>

            {emojiOpen && !disabled && (
              <div
                role="dialog"
                aria-label="Emoji picker"
                className="absolute bottom-full left-0 z-30 mb-2 w-64 rounded-xl border bg-popover p-2 shadow-lg"
              >
                <div className="grid grid-cols-8 gap-0.5">
                  {EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={(event) =>
                        insertEmoji(emoji, event.timeStamp)
                      }
                      className="flex size-7 items-center justify-center rounded-md text-base transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
                      aria-label={`Insert ${emoji}`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {remaining <= 100 && (
              <span
                className={cn(
                  "absolute right-3 bottom-2.5 text-[10px] tabular-nums text-muted-foreground",
                  remaining < 0 && "text-destructive",
                )}
              >
                {remaining}
              </span>
            )}
          </div>

          <Button
            type="button"
            size="icon"
            className="size-11 shrink-0 rounded-xl"
            onClick={() => void submit()}
            disabled={disabled || sending || !value.trim()}
            aria-label="Send message"
          >
            {sending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <SendHorizonal className="size-4" />
            )}
          </Button>
        </div>
        {!compact && (
          <p className="mt-1.5 px-1 text-[11px] text-muted-foreground">
            Enter to send · Shift + Enter for a new line · Never share passwords
            or personal details.
          </p>
        )}
      </div>
    </div>
  );
}
