"use client";

import {
  Ban,
  Camera,
  CameraOff,
  Expand,
  Mic,
  MicOff,
  MoreHorizontal,
  PhoneOff,
  RefreshCw,
  ShieldAlert,
  SkipForward,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export function CallControls({
  micEnabled,
  camEnabled,
  onToggleMic,
  onToggleCam,
  onSwitchCamera,
  canSwitchCamera,
  switchingCamera,
  onFullscreen,
  onNext,
  onEnd,
  onReport,
  onBlock,
  nextDisabled,
  actionsDisabled,
}: {
  micEnabled: boolean;
  camEnabled: boolean;
  onToggleMic: () => void;
  onToggleCam: () => void;
  onSwitchCamera: () => void;
  canSwitchCamera: boolean;
  switchingCamera: boolean;
  onFullscreen: () => void;
  onNext: () => void;
  onEnd: () => void;
  onReport: () => void;
  onBlock: () => void;
  nextDisabled?: boolean;
  actionsDisabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <div className="flex items-center gap-1 rounded-full border bg-card p-1.5 shadow-xs">
        <IconControl
          label={micEnabled ? "Mute microphone" : "Unmute microphone"}
          onClick={onToggleMic}
          className={
            !micEnabled ? "bg-destructive/10 text-destructive hover:bg-destructive/15 hover:text-destructive" : undefined
          }
        >
          {micEnabled ? <Mic /> : <MicOff />}
        </IconControl>

        <IconControl
          label={camEnabled ? "Turn camera off" : "Turn camera on"}
          onClick={onToggleCam}
          className={
            !camEnabled ? "bg-destructive/10 text-destructive hover:bg-destructive/15 hover:text-destructive" : undefined
          }
        >
          {camEnabled ? <Camera /> : <CameraOff />}
        </IconControl>

        {canSwitchCamera && (
          <IconControl
            label="Switch camera"
            onClick={onSwitchCamera}
            disabled={switchingCamera}
          >
            <RefreshCw className={cn(switchingCamera && "animate-spin")} />
          </IconControl>
        )}

        <IconControl label="Fullscreen" onClick={onFullscreen}>
          <Expand />
        </IconControl>
      </div>

      <div className="flex items-center gap-1 rounded-full border bg-card p-1.5 shadow-xs">
        <Button
          type="button"
          size="sm"
          className="h-9 rounded-full px-4"
          onClick={onNext}
          disabled={nextDisabled}
        >
          <SkipForward className="size-4" />
          Next
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-9 rounded-full text-muted-foreground"
              aria-label="More options"
              disabled={actionsDisabled}
            >
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem
              onSelect={onReport}
              disabled={actionsDisabled}
            >
              <ShieldAlert className="size-4" />
              Report person
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={onBlock} disabled={actionsDisabled}>
              <Ban className="size-4" />
              Block person
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onSelect={onEnd}
              disabled={actionsDisabled}
            >
              <PhoneOff className="size-4" />
              End chat
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Separator orientation="vertical" className="mx-0.5 h-6" />

        <IconControl
          label="End chat"
          onClick={onEnd}
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <PhoneOff />
        </IconControl>
      </div>
    </div>
  );
}

function IconControl({
  label,
  onClick,
  disabled,
  className,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className={cn("size-9 rounded-full text-muted-foreground", className)}
          onClick={onClick}
          disabled={disabled}
          aria-label={label}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
