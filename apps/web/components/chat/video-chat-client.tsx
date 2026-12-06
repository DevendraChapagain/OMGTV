"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CameraOff,
  Gamepad2,
  MicOff,
  SkipForward,
  Video,
  Volume2,
  WifiOff,
} from "lucide-react";
import { toast } from "sonner";
import type { ReportReason } from "@omgtv/shared/types";

import { BlockDialog } from "@/components/chat/block-dialog";
import { CallControls } from "@/components/chat/call-controls";
import { ChatFooter } from "@/components/chat/chat-footer";
import { ChatSetup } from "@/components/chat/chat-setup";
import { GameInviteBanner } from "@/components/chat/games/game-invite-banner";
import { GamesDialog } from "@/components/chat/games/games-dialog";
import { PeerAvatar } from "@/components/chat/message-list";
import { ReportDialog } from "@/components/chat/report-dialog";
import { VideoChatPanel } from "@/components/chat/video-chat-panel";
import { WaitingState } from "@/components/chat/waiting-state";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { useGames } from "@/hooks/use-games";
import { useIceServers } from "@/hooks/use-ice-servers";
import { useRandomChat } from "@/hooks/use-random-chat";
import { useVideoCall } from "@/hooks/use-video-call";
import { endReasonCopy, filterLabels, peerDetailLabels } from "@/lib/peer";
import { cn } from "@/lib/utils";

export function VideoChatClient() {
  const chat = useRandomChat({ mode: "video" });
  const iceServers = useIceServers();
  const call = useVideoCall({
    socket: chat.socket,
    match: chat.match,
    iceServers,
  });
  const games = useGames({ socket: chat.socket, match: chat.match });

  const [starting, setStarting] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [blockOpen, setBlockOpen] = useState(false);
  const [gamesOpen, setGamesOpen] = useState(false);
  const [needsAudioTap, setNeedsAudioTap] = useState(false);

  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const callAreaRef = useRef<HTMLDivElement>(null);

  const { phase, match, lastPeer, endReason } = chat;

  useEffect(() => {
    const video = remoteVideoRef.current;
    if (!video) return;

    if (call.remoteStream) {
      video.srcObject = call.remoteStream;
      void video
        .play()
        .then(() => setNeedsAudioTap(false))
        .catch(() => setNeedsAudioTap(true));
    } else {
      video.srcObject = null;
    }
  }, [call.remoteStream]);

  useEffect(() => {
    const video = localVideoRef.current;
    if (!video || phase === "idle") return;

    video.srcObject = call.localStream;
    if (call.localStream) {
      void video.play().catch(() => {
        // Autoplay can still be blocked; the preview stays attached and
        // will start as soon as the browser allows it.
      });
    }
    return () => {
      video.srcObject = null;
    };
  }, [call.localStream, phase]);

  const handleStart = async () => {
    if (starting) return;
    setStarting(true);

    try {
      if (!chat.connected) {
        toast.error("The chat server isn't connected yet.");
        chat.reconnect();
        return;
      }

      const mediaOk = await call.startMedia();
      if (!mediaOk) return;

      await chat.joinQueue();
    } finally {
      setStarting(false);
    }
  };

  const handleNext = async () => {
    if (call.mediaStatus !== "ready") {
      const ok = await call.startMedia();
      if (!ok) return;
    }
    await chat.findNext();
  };

  const handleCancel = async () => {
    await chat.cancelSearch();
    call.stopMedia();
  };

  const handleEnd = async () => {
    await chat.endChat();
    call.stopMedia();
  };

  const handleReport = async (reason: ReportReason, details?: string) => {
    const ok = await chat.report(reason, details);
    if (ok) call.stopMedia();
    return ok;
  };

  const handleBlock = async () => {
    const ok = await chat.block();
    if (ok) call.stopMedia();
    return ok;
  };

  const toggleFullscreen = async () => {
    const element = callAreaRef.current;
    if (!element) return;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await element.requestFullscreen();
      }
    } catch {
      toast.error("Fullscreen isn't available in this browser.");
    }
  };

  const enableAudio = () => {
    void remoteVideoRef.current
      ?.play()
      .then(() => setNeedsAudioTap(false))
      .catch(() => toast.error("Tap the video once to enable audio."));
  };

  const chatPeer = match?.peer ?? (phase === "ended" ? lastPeer : null);
  const peerLabels = chatPeer ? peerDetailLabels(chatPeer) : [];
  const filters = filterLabels(chat.filters);
  const endedCopy = endReasonCopy(endReason);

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

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-5 sm:px-6 sm:py-7">
        {phase === "idle" ? (
          <ChatSetup
            mode="video"
            filters={chat.filters}
            onFiltersChange={chat.setFilters}
            onStart={handleStart}
            busy={starting}
            busyLabel={
              call.mediaStatus === "requesting"
                ? "Waiting for camera permission…"
                : "Finding someone…"
            }
            error={call.mediaError}
            connected={chat.connected}
            mediaActive={call.mediaStatus === "ready"}
            onReleaseMedia={call.stopMedia}
          />
        ) : (
          <>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
                  Video chat
                </h1>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {phase === "matched"
                    ? "You're connected to a real stranger."
                    : phase === "searching"
                      ? "We're finding someone available right now."
                      : "This conversation has ended."}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
                    !chat.connected
                      ? "border-destructive/30 bg-destructive/5 text-destructive"
                      : phase === "matched" && call.callStatus === "connected"
                        ? "border-success/30 bg-success/10 text-success"
                        : "bg-secondary text-muted-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      !chat.connected
                        ? "bg-destructive"
                        : phase === "matched" && call.callStatus === "connected"
                          ? "bg-success"
                          : "bg-muted-foreground",
                    )}
                  />
                  {!chat.connected
                    ? "Offline"
                    : phase === "matched"
                      ? callStatusLabel(call.callStatus)
                      : phase === "searching"
                        ? "Searching"
                        : "Ended"}
                </span>
              </div>
            </div>

            <GameInviteBanner
              games={games}
              onOpen={() => setGamesOpen(true)}
              className="mb-4"
            />

            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
              <div
                ref={callAreaRef}
                className="space-y-4 [&:fullscreen]:flex [&:fullscreen]:h-dvh [&:fullscreen]:w-dvw [&:fullscreen]:flex-col [&:fullscreen]:justify-center [&:fullscreen]:bg-zinc-950 [&:fullscreen]:p-4"
              >
                <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-border/60 bg-zinc-950">
                  {phase === "searching" && (
                    <WaitingState
                      onCancel={() => void handleCancel()}
                      filters={filters}
                      variant="dark"
                    />
                  )}

                  {phase === "matched" && call.remoteStream && (
                    <video
                      ref={remoteVideoRef}
                      autoPlay
                      playsInline
                      className="h-full w-full object-cover"
                    />
                  )}

                  {phase === "matched" && !call.remoteStream && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center text-white">
                      <div className="relative flex size-20 items-center justify-center">
                        <span className="absolute inset-0 rounded-full border border-white/10 animate-pulse-ring" />
                        <span className="flex size-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06]">
                          <Video className="size-6 text-white/75" />
                        </span>
                      </div>
                      <p className="text-sm font-medium">Connecting video…</p>
                    </div>
                  )}

                  {phase === "matched" && match && (
                    <>
                      <div className="absolute top-3 left-3 z-10 flex max-w-[60%] items-center gap-2 rounded-full border border-white/10 bg-black/50 py-1 pr-3 pl-1 text-white">
                        <PeerAvatar
                          alias={match.peer.alias}
                          className="size-7 bg-white/10 text-xs text-white"
                        />
                        <div className="min-w-0 leading-tight">
                          <p className="truncate text-xs font-medium">
                            {match.peer.alias}
                          </p>
                          {peerLabels.length > 0 && (
                            <p className="truncate text-[10px] text-white/50">
                              {peerLabels.join(" · ")}
                            </p>
                          )}
                        </div>
                      </div>

                    </>
                  )}

                  {call.localStream && (
                    <div className="absolute right-3 bottom-3 z-10 aspect-video w-24 overflow-hidden rounded-xl border border-white/15 bg-black sm:w-36">
                      <video
                        ref={localVideoRef}
                        autoPlay
                        muted
                        playsInline
                        className="h-full w-full -scale-x-100 object-cover"
                      />
                      {!call.camEnabled && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/75">
                          <CameraOff className="size-5 text-white/60" />
                        </div>
                      )}
                      {!call.micEnabled && (
                        <span className="absolute bottom-1.5 left-1.5 flex size-5 items-center justify-center rounded-full bg-black/70">
                          <MicOff className="size-3 text-white/70" />
                        </span>
                      )}
                      <span className="absolute top-1.5 right-1.5 rounded bg-black/60 px-1 py-0.5 text-[9px] font-medium text-white/60">
                        You
                      </span>
                    </div>
                  )}

                  {phase === "matched" &&
                    call.callStatus !== "connected" &&
                    call.callStatus !== "idle" &&
                    call.remoteStream && (
                      <div className="absolute inset-x-0 top-14 z-10 flex justify-center">
                        <span className="rounded-full border border-amber-400/20 bg-black/60 px-3 py-1 text-[11px] text-amber-200">
                          {call.callStatus === "connecting" &&
                            "Connecting video…"}
                          {call.callStatus === "disconnected" &&
                            "Video connection unstable — trying to recover…"}
                        </span>
                      </div>
                    )}

                  {phase === "matched" && call.callStatus === "failed" && (
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-zinc-950/90 px-6 text-center text-white">
                      <span className="flex size-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06]">
                        <AlertTriangle className="size-5 text-amber-300" />
                      </span>
                      <div>
                        <p className="text-sm font-medium">
                          Video connection failed
                        </p>
                        <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-white/50">
                          {call.callError ??
                            "This can happen on restrictive networks. Try the next person, or use text chat."}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <Button
                          type="button"
                          size="sm"
                          className="rounded-full"
                          onClick={() => void handleNext()}
                          disabled={!chat.connected}
                        >
                          <SkipForward className="size-4" />
                          Next stranger
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="rounded-full border-white/15 bg-transparent text-white hover:bg-white/10 hover:text-white"
                          onClick={() => void handleEnd()}
                        >
                          End chat
                        </Button>
                        <Button
                          asChild
                          size="sm"
                          variant="ghost"
                          className="rounded-full text-white/60 hover:bg-white/10 hover:text-white"
                        >
                          <Link href="/text">Use text chat</Link>
                        </Button>
                      </div>
                    </div>
                  )}

                  {phase === "ended" && (
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-zinc-950/90 px-6 text-center text-white">
                      <span className="flex size-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06]">
                        <Video className="size-5 text-white/60" />
                      </span>
                      <div>
                        <p className="text-sm font-medium">{endedCopy.title}</p>
                        <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-white/50">
                          {endedCopy.description}
                        </p>
                        {lastPeer && (
                          <p className="mt-2 text-[11px] text-white/35">
                            Last chat: {lastPeer.alias}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <Button
                          type="button"
                          size="sm"
                          className="rounded-full"
                          onClick={() => void handleNext()}
                          disabled={!chat.connected}
                        >
                          <SkipForward className="size-4" />
                          Find someone new
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="rounded-full border-white/15 bg-transparent text-white hover:bg-white/10 hover:text-white"
                          onClick={() => void handleEnd()}
                        >
                          End chat
                        </Button>
                      </div>
                    </div>
                  )}

                  {needsAudioTap &&
                    phase === "matched" &&
                    call.remoteStream && (
                    <button
                      type="button"
                      onClick={enableAudio}
                      className="absolute top-1/2 left-1/2 z-30 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-black shadow-lg"
                    >
                      <Volume2 className="size-4" />
                      Tap to enable audio
                    </button>
                  )}
                </div>

                <CallControls
                  micEnabled={call.micEnabled}
                  camEnabled={call.camEnabled}
                  onToggleMic={call.toggleMic}
                  onToggleCam={call.toggleCam}
                  onSwitchCamera={() => void call.switchCamera()}
                  canSwitchCamera={call.hasMultipleCameras}
                  switchingCamera={call.switchingCamera}
                  onFullscreen={() => void toggleFullscreen()}
                  onNext={() => void handleNext()}
                  onEnd={() => void handleEnd()}
                  onReport={() => setReportOpen(true)}
                  onBlock={() => setBlockOpen(true)}
                  nextDisabled={phase === "searching" || !chat.connected}
                  actionsDisabled={phase !== "matched"}
                />

                {phase === "matched" && (
                  <div className="flex justify-center">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="relative rounded-full"
                      onClick={() => setGamesOpen(true)}
                    >
                      <Gamepad2 className="size-4" />
                      Play a game
                      {(games.state.incoming || games.state.active) && (
                        <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-primary" />
                      )}
                    </Button>
                  </div>
                )}
              </div>

              <VideoChatPanel
                phase={phase}
                peer={chatPeer}
                peerLabels={peerLabels}
                messages={chat.messages}
                peerTyping={chat.peerTyping}
                onSend={chat.sendMessage}
                onTyping={chat.sendTyping}
              />
            </div>
          </>
        )}
      </main>

      <ChatFooter />

      <ReportDialog
        open={reportOpen}
        onOpenChange={setReportOpen}
        onSubmit={handleReport}
        peerAlias={match?.peer.alias ?? lastPeer?.alias}
      />
      <BlockDialog
        open={blockOpen}
        onOpenChange={setBlockOpen}
        onConfirm={handleBlock}
        peerAlias={match?.peer.alias ?? lastPeer?.alias}
      />
      <GamesDialog
        open={gamesOpen}
        onOpenChange={setGamesOpen}
        games={games}
        peerAlias={match?.peer.alias ?? lastPeer?.alias ?? "Stranger"}
        disabled={phase !== "matched"}
      />
    </div>
  );
}

function callStatusLabel(status: ReturnType<typeof useVideoCall>["callStatus"]): string {
  switch (status) {
    case "connected":
      return "Connected";
    case "connecting":
      return "Connecting";
    case "disconnected":
      return "Reconnecting";
    case "failed":
      return "Connection failed";
    default:
      return "Ready";
  }
}
