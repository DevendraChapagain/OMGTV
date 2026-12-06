"use client";

import type { RpsChoice } from "@omgtv/shared/types";
import { RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { UseGamesResult } from "@/hooks/use-games";
import { cn } from "@/lib/utils";

const CHOICES: { value: RpsChoice; label: string; emoji: string }[] = [
  { value: "rock", label: "Rock", emoji: "✊" },
  { value: "paper", label: "Paper", emoji: "✋" },
  { value: "scissors", label: "Scissors", emoji: "✌️" },
];

export function RockPaperScissors({ games }: { games: UseGamesResult }) {
  const { rps, role } = games.state;
  if (!role) return null;

  const peerRole = role === "host" ? "guest" : "host";
  const myPick = rps.picks[role];
  const peerPick = rps.picks[peerRole];
  const lastRound = rps.history[rps.history.length - 1];
  const revealed =
    myPick !== null && peerPick !== null && lastRound?.round === rps.round;

  const winnerRole = rps.matchOver
    ? rps.score.host >= 3
      ? "host"
      : "guest"
    : null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-2xl border bg-secondary/40 px-4 py-2.5 text-sm">
        <span className="font-medium">
          You <span className="tabular-nums">{rps.score[role]}</span>
        </span>
        <span className="text-xs text-muted-foreground">
          First to 3 · Round {rps.round}
        </span>
        <span className="font-medium">
          <span className="tabular-nums">{rps.score[peerRole]}</span> Them
        </span>
      </div>

      {rps.matchOver ? (
        <div className="space-y-4 rounded-2xl border bg-card p-6 text-center">
          <p className="text-4xl">{winnerRole === role ? "🏆" : "💪"}</p>
          <p className="text-lg font-semibold">
            {winnerRole === role ? "You won the match!" : "They won the match."}
          </p>
          <p className="text-sm text-muted-foreground">
            Final score {rps.score[role]} : {rps.score[peerRole]}
          </p>
          <Button
            type="button"
            className="rounded-full"
            onClick={() => games.send({ type: "rematch" })}
          >
            <RotateCcw className="size-4" />
            Rematch
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2">
            {CHOICES.map((choice) => (
              <button
                key={choice.value}
                type="button"
                onClick={() =>
                  games.send({ type: "pick", round: rps.round, choice: choice.value })
                }
                disabled={myPick !== null}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-2xl border bg-card px-2 py-5 text-sm font-medium transition-all hover:-translate-y-0.5 hover:shadow-sm",
                  myPick === choice.value &&
                    "border-primary/50 bg-primary/5 shadow-sm",
                  myPick !== null && myPick !== choice.value && "opacity-50",
                )}
              >
                <span className="text-3xl">{choice.emoji}</span>
                {choice.label}
              </button>
            ))}
          </div>

          <div className="min-h-24 rounded-2xl border bg-secondary/30 p-4">
            {revealed ? (
              <div className="flex items-center justify-center gap-6 text-center">
                <Reveal
                  label="You"
                  emoji={emojiFor(myPick)}
                  highlight={lastRound.winner === role}
                />
                <span className="text-xs font-medium text-muted-foreground">vs</span>
                <Reveal
                  label="Them"
                  emoji={emojiFor(peerPick)}
                  highlight={lastRound.winner === peerRole}
                />
              </div>
            ) : (
              <div className="flex h-16 items-center justify-center text-sm text-muted-foreground">
                {myPick === null
                  ? "Pick your move…"
                  : peerPick === null
                    ? "Waiting for them to pick…"
                    : ""}
              </div>
            )}
          </div>

          {revealed && (
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium">
                {lastRound.winner === "tie"
                  ? "Tie round."
                  : lastRound.winner === role
                    ? "You won this round! 🎉"
                    : "They won this round."}
              </p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="rounded-full"
                onClick={() =>
                  games.send({ type: "next-round", round: rps.round })
                }
              >
                Next round
              </Button>
            </div>
          )}
        </>
      )}

      {rps.history.length > 0 && (
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">History</p>
          <div className="flex flex-wrap gap-1.5">
            {rps.history.map((round) => (
              <span
                key={round.round}
                className={cn(
                  "rounded-full border px-2 py-1 text-xs",
                  round.winner === "tie"
                    ? "text-muted-foreground"
                    : round.winner === role
                      ? "border-success/30 bg-success/10 text-success"
                      : "border-destructive/30 bg-destructive/5 text-destructive",
                )}
              >
                {emojiFor(round.host)} vs {emojiFor(round.guest)}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Reveal({
  label,
  emoji,
  highlight,
}: {
  label: string;
  emoji: string;
  highlight: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-1 rounded-xl px-3 py-2",
        highlight && "bg-success/10",
      )}
    >
      <span className="text-3xl">{emoji}</span>
      <span className="text-[11px] text-muted-foreground">{label}</span>
    </div>
  );
}

function emojiFor(choice: RpsChoice | null | undefined): string {
  return CHOICES.find((item) => item.value === choice)?.emoji ?? "❔";
}
