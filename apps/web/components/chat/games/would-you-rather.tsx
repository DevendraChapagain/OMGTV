"use client";

import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { UseGamesResult } from "@/hooks/use-games";
import { WOULD_YOU_RATHER_QUESTIONS } from "@/lib/games";
import { cn } from "@/lib/utils";

export function WouldYouRather({ games }: { games: UseGamesResult }) {
  const { wyr, role } = games.state;
  if (!role) return null;

  const peerRole = role === "host" ? "guest" : "host";
  const question =
    WOULD_YOU_RATHER_QUESTIONS[
      wyr.index % WOULD_YOU_RATHER_QUESTIONS.length
    ];
  if (!question) return null;

  const myVote = wyr.votes[role];
  const peerVote = wyr.votes[peerRole];
  const revealed = myVote !== null && peerVote !== null;
  const same = revealed && myVote === peerVote;

  const vote = (option: 0 | 1) =>
    games.send({ type: "vote", index: wyr.index, option });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-2xl border bg-secondary/40 px-4 py-2.5 text-sm">
        <span className="font-medium">
          Agreed <span className="tabular-nums">{wyr.agree}</span> /{" "}
          <span className="tabular-nums">{wyr.rounds}</span>
        </span>
        <span className="text-xs text-muted-foreground">
          Question {(wyr.index % WOULD_YOU_RATHER_QUESTIONS.length) + 1}
        </span>
      </div>

      <p className="text-center text-sm font-medium text-muted-foreground">
        Would you rather…
      </p>

      <div className="grid gap-2 sm:grid-cols-2">
        <OptionCard
          label={question.a}
          selected={myVote === 0}
          peerSelected={revealed && peerVote === 0}
          disabled={myVote !== null}
          onClick={() => vote(0)}
        />
        <OptionCard
          label={question.b}
          selected={myVote === 1}
          peerSelected={revealed && peerVote === 1}
          disabled={myVote !== null}
          onClick={() => vote(1)}
        />
      </div>

      <div className="min-h-10 rounded-2xl border bg-secondary/30 px-4 py-3 text-center text-sm">
        {revealed ? (
          same ? (
            <span className="font-medium text-success">
              You both picked the same thing 🤝
            </span>
          ) : (
            <span className="text-muted-foreground">
              You picked differently this time.
            </span>
          )
        ) : myVote !== null ? (
          <span className="text-muted-foreground">Waiting for their pick…</span>
        ) : (
          <span className="text-muted-foreground">Pick one to see their answer.</span>
        )}
      </div>

      <div className="flex justify-end">
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="rounded-full"
          onClick={() => games.send({ type: "next", from: wyr.index })}
        >
          Next question
          <ArrowRight className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}

function OptionCard({
  label,
  selected,
  peerSelected,
  disabled,
  onClick,
}: {
  label: string;
  selected: boolean;
  peerSelected: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "relative flex min-h-24 items-center justify-center rounded-2xl border bg-card p-4 text-center text-sm font-medium leading-snug transition-all",
        !disabled && "hover:-translate-y-0.5 hover:shadow-sm",
        selected && "border-primary/50 bg-primary/5 shadow-sm",
      )}
    >
      {label}
      <span className="absolute -top-2 flex gap-1">
        {selected && (
          <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-medium text-primary-foreground">
            You
          </span>
        )}
        {peerSelected && (
          <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-foreground">
            Them
          </span>
        )}
      </span>
    </button>
  );
}
