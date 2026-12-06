"use client";

import type { GameKind } from "@omgtv/shared/types";
import { Gamepad2, Loader2, X } from "lucide-react";

import { DrawAndGuess } from "@/components/chat/games/draw-and-guess";
import { RockPaperScissors } from "@/components/chat/games/rock-paper-scissors";
import { TicTacToe } from "@/components/chat/games/tic-tac-toe";
import { WouldYouRather } from "@/components/chat/games/would-you-rather";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { UseGamesResult } from "@/hooks/use-games";
import { GAME_META } from "@/lib/games";
import { cn } from "@/lib/utils";

const GAME_ORDER: GameKind[] = [
  "tic-tac-toe",
  "rock-paper-scissors",
  "draw-and-guess",
  "would-you-rather",
];

export function GamesDialog({
  open,
  onOpenChange,
  games,
  peerAlias,
  disabled = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  games: UseGamesResult;
  peerAlias: string;
  disabled?: boolean;
}) {
  const { state } = games;
  const active = state.active;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Gamepad2 className="size-5 text-primary" />
            {active ? GAME_META[active].title : "Games"}
          </DialogTitle>
          <DialogDescription>
            {active
              ? `Playing with ${peerAlias}.`
              : `Play a quick game with ${peerAlias}.`}
          </DialogDescription>
        </DialogHeader>

        {state.notice && (
          <div className="flex items-center justify-between gap-2 rounded-xl border bg-secondary/50 px-3 py-2 text-xs text-muted-foreground">
            {state.notice}
            <button
              type="button"
              onClick={games.clearNotice}
              aria-label="Dismiss"
              className="rounded-full p-0.5 hover:bg-secondary"
            >
              <X className="size-3.5" />
            </button>
          </div>
        )}

        {disabled ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Games unlock once you&apos;re matched with someone.
          </p>
        ) : active ? (
          <div className="space-y-4">
            {active === "tic-tac-toe" && <TicTacToe games={games} />}
            {active === "rock-paper-scissors" && (
              <RockPaperScissors games={games} />
            )}
            {active === "draw-and-guess" && <DrawAndGuess games={games} />}
            {active === "would-you-rather" && <WouldYouRather games={games} />}

            <div className="flex justify-center border-t pt-3">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="rounded-full text-muted-foreground"
                onClick={games.leave}
              >
                Leave game
              </Button>
            </div>
          </div>
        ) : state.incoming ? (
          <div className="space-y-5 py-4 text-center">
            <p className="text-4xl">{GAME_META[state.incoming].emoji}</p>
            <div>
              <p className="font-medium">
                {peerAlias} invited you to play{" "}
                {GAME_META[state.incoming].title}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {GAME_META[state.incoming].description}
              </p>
            </div>
            <div className="flex justify-center gap-2">
              <Button
                type="button"
                className="rounded-full px-6"
                onClick={games.accept}
              >
                Accept
              </Button>
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={games.decline}
              >
                Decline
              </Button>
            </div>
          </div>
        ) : state.outgoing ? (
          <div className="space-y-5 py-4 text-center">
            <p className="text-4xl">{GAME_META[state.outgoing].emoji}</p>
            <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              Waiting for {peerAlias} to accept {GAME_META[state.outgoing].title}…
            </p>
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={games.decline}
            >
              Cancel invite
            </Button>
          </div>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {GAME_ORDER.map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => games.invite(kind)}
                className={cn(
                  "group flex flex-col items-start gap-3 rounded-2xl border bg-card p-4 text-left transition-all hover:-translate-y-0.5 hover:border-foreground/15 hover:shadow-md",
                )}
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-xl">
                  {GAME_META[kind].emoji}
                </span>
                <span className="block text-sm font-semibold">
                  {GAME_META[kind].title}
                </span>
                <span className="-mt-2 block text-xs leading-relaxed text-muted-foreground">
                  {GAME_META[kind].description}
                </span>
              </button>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
