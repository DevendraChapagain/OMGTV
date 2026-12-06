"use client";

import { useState } from "react";
import {
  Ban,
  Gamepad2,
  Loader2,
  MessageCircle,
  MoreHorizontal,
  PhoneOff,
  ShieldAlert,
  SkipForward,
  WifiOff,
} from "lucide-react";
import { toast } from "sonner";

import { BlockDialog } from "@/components/chat/block-dialog";
import { ChatComposer } from "@/components/chat/chat-composer";
import { ChatFooter } from "@/components/chat/chat-footer";
import { ChatSetup } from "@/components/chat/chat-setup";
import { GameInviteBanner } from "@/components/chat/games/game-invite-banner";
import { GamesDialog } from "@/components/chat/games/games-dialog";
import { MessageList, PeerAvatar } from "@/components/chat/message-list";
import { ReportDialog } from "@/components/chat/report-dialog";
import { WaitingState } from "@/components/chat/waiting-state";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useGames } from "@/hooks/use-games";
import { useRandomChat } from "@/hooks/use-random-chat";
import { endReasonCopy, filterLabels, peerDetailLabels } from "@/lib/peer";
import { cn } from "@/lib/utils";

export function TextChatClient() {
  const chat = useRandomChat({ mode: "text" });
  const games = useGames({ socket: chat.socket, match: chat.match });

  const [starting, setStarting] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [blockOpen, setBlockOpen] = useState(false);
  const [gamesOpen, setGamesOpen] = useState(false);

  const { phase, match, lastPeer, endReason } = chat;
  const peerAlias = match?.peer.alias ?? lastPeer?.alias ?? "Stranger";
  const peerLabels = match ? peerDetailLabels(match.peer) : [];
  const filters = filterLabels(chat.filters);
  const endedCopy = endReasonCopy(endReason);
  const inSession = phase !== "idle";

  const handleStart = async () => {
    if (starting) return;
    setStarting(true);

    try {
      if (!chat.connected) {
        toast.error("The chat server isn't connected yet.");
        chat.reconnect();
        return;
      }
      await chat.joinQueue();
    } finally {
      setStarting(false);
    }
  };

  const handleNext = async () => {
    await chat.findNext();
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader compact />

      {!chat.connected && (
        <div className="border-b border-destructive/20 bg-destructive/5">
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-2 text-xs sm:px-6">
            <span className="flex items-center gap-2 text-destructive">
              <WifiOff className="size-3.5" />
              {chat.connectionError ??
                (chat.connecting
                  ? "Connecting to the chat server…"
                  : "Connection lost. Reconnecting…")}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7"
              onClick={chat.reconnect}
            >
              Retry
            </Button>
          </div>
        </div>
      )}

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-5 sm:px-6 sm:py-7">
        {!inSession ? (
          <ChatSetup
            mode="text"
            filters={chat.filters}
            onFiltersChange={chat.setFilters}
            onStart={handleStart}
            busy={starting}
            busyLabel="Joining the queue…"
            error={null}
            connected={chat.connected}
          />
        ) : (
          <>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
                  Text chat
                </h1>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {phase === "matched"
                    ? "Messages are relayed live and never stored."
                    : phase === "searching"
                      ? "We're finding someone who wants to chat."
                      : "This conversation has ended."}
                </p>
              </div>
              <span
                className={cn(
                  "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
                  !chat.connected
                    ? "border-destructive/30 bg-destructive/5 text-destructive"
                    : phase === "matched"
                      ? "border-success/30 bg-success/10 text-success"
                      : "bg-secondary text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    !chat.connected
                      ? "bg-destructive"
                      : phase === "matched"
                        ? "bg-success"
                        : "bg-muted-foreground",
                  )}
                />
                {!chat.connected
                  ? "Offline"
                  : phase === "matched"
                    ? "Connected"
                    : phase === "searching"
                      ? "Searching"
                      : "Ended"}
              </span>
            </div>

            <GameInviteBanner
              games={games}
              onOpen={() => setGamesOpen(true)}
              className="mb-3"
            />

            <div className="flex h-[calc(100dvh-11rem)] min-h-[480px] flex-col overflow-hidden rounded-3xl border bg-card shadow-xs">
              <div className="flex min-h-16 items-center justify-between gap-3 border-b px-4 py-2.5 sm:px-5">
                <div className="flex min-w-0 items-center gap-3">
                  {phase === "matched" ? (
                    <PeerAvatar alias={peerAlias} />
                  ) : (
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground">
                      {phase === "searching" ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <MessageCircle className="size-4" />
                      )}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {phase === "matched"
                        ? peerAlias
                        : phase === "searching"
                          ? "Finding someone…"
                          : "Chat ended"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {phase === "matched"
                        ? peerLabels.length > 0
                          ? peerLabels.join(" · ")
                          : "Connected"
                        : phase === "searching"
                          ? "This usually takes a few seconds"
                          : endedCopy.title}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {phase !== "searching" && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="rounded-full"
                      onClick={() => void handleNext()}
                      disabled={!chat.connected}
                    >
                      <SkipForward className="size-3.5" />
                      Next
                    </Button>
                  )}

                  {phase === "matched" && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="relative rounded-full"
                      onClick={() => setGamesOpen(true)}
                    >
                      <Gamepad2 className="size-3.5" />
                      <span className="hidden sm:inline">Games</span>
                      {(games.state.incoming || games.state.active) && (
                        <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-primary" />
                      )}
                    </Button>
                  )}

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-9 rounded-full text-muted-foreground"
                        aria-label="Chat options"
                      >
                        <MoreHorizontal className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem
                        onSelect={() => setReportOpen(true)}
                        disabled={phase !== "matched"}
                      >
                        <ShieldAlert className="size-4" />
                        Report person
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onSelect={() => setBlockOpen(true)}
                        disabled={phase !== "matched"}
                      >
                        <Ban className="size-4" />
                        Block person
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        variant="destructive"
                        onSelect={() => void chat.endChat()}
                      >
                        <PhoneOff className="size-4" />
                        End chat
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              {phase === "searching" ? (
                <WaitingState
                  onCancel={() => void chat.cancelSearch()}
                  filters={filters}
                />
              ) : (
                <>
                  <MessageList
                    messages={chat.messages}
                    peerAlias={peerAlias}
                    peerTyping={chat.peerTyping}
                    ended={phase === "ended"}
                  />

                  {phase === "matched" ? (
                    <ChatComposer
                      disabled={phase !== "matched"}
                      placeholder="Type a message…"
                      onSend={chat.sendMessage}
                      onTyping={chat.sendTyping}
                    />
                  ) : (
                    <div className="flex flex-col gap-3 border-t bg-secondary/30 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="text-sm font-medium">{endedCopy.title}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                          {endedCopy.description}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <Button
                          type="button"
                          size="sm"
                          className="rounded-full"
                          onClick={() => void handleNext()}
                          disabled={!chat.connected}
                        >
                          <SkipForward className="size-3.5" />
                          Next stranger
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="rounded-full"
                          onClick={() => void chat.endChat()}
                        >
                          Back to start
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </main>

      <ChatFooter />

      <ReportDialog
        open={reportOpen}
        onOpenChange={setReportOpen}
        onSubmit={chat.report}
        peerAlias={peerAlias}
      />
      <BlockDialog
        open={blockOpen}
        onOpenChange={setBlockOpen}
        onConfirm={chat.block}
        peerAlias={peerAlias}
      />
      <GamesDialog
        open={gamesOpen}
        onOpenChange={setGamesOpen}
        games={games}
        peerAlias={peerAlias}
        disabled={phase !== "matched"}
      />
    </div>
  );
}
