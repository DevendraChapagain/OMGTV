"use client";

import { Button } from "@/components/ui/button";
import type { UseGamesResult } from "@/hooks/use-games";
import { GAME_META } from "@/lib/games";
import { cn } from "@/lib/utils";

export function GameInviteBanner({
  games,
  onOpen,
  className,
}: {
  games: UseGamesResult;
  onOpen?: () => void;
  className?: string;
}) {
  const incoming = games.state.incoming;
  if (!incoming) return null;

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-card px-4 py-2.5 text-sm shadow-xs",
        className,
      )}
    >
      <span className="flex min-w-0 items-center gap-2">
        <span className="text-lg">{GAME_META[incoming].emoji}</span>
        <span className="truncate">
          They invited you to play{" "}
          <strong className="font-semibold">{GAME_META[incoming].title}</strong>
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-1.5">
        <Button
          type="button"
          size="sm"
          className="rounded-full"
          onClick={() => {
            games.accept();
            onOpen?.();
          }}
        >
          Accept
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="rounded-full"
          onClick={games.decline}
        >
          Decline
        </Button>
      </span>
    </div>
  );
}
