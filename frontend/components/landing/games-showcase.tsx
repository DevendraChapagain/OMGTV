"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChevronRight,
  RotateCcw,
  Send,
  Sparkles,
} from "lucide-react";

import { Reveal } from "@/components/landing/reveal";
import { SectionHeading } from "@/components/landing/section-heading";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function GamesShowcase() {
  return (
    <section
      id="games"
      aria-labelledby="games-title"
      className="relative scroll-mt-24 border-t border-border/60"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-primary/[0.05] [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />
      <div className="relative mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <Reveal>
          <SectionHeading
            id="games-title"
            eyebrow="Chat is just the beginning"
            title="Don't just talk. Play together."
            description="Turn a random conversation into a shared experience. Challenge your match, compete, laugh, and find new ways to connect."
          />
        </Reveal>

        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Reveal>
            <GameCard
              title="Tic-Tac-Toe"
              description="Classic three-in-a-row, turn by turn."
              preview={<TicTacToePreview />}
            />
          </Reveal>
          <Reveal delay={60}>
            <GameCard
              title="Rock Paper Scissors"
              description="Pick at the same time, first to three wins."
              preview={<RockPaperScissorsPreview />}
            />
          </Reveal>
          <Reveal delay={120}>
            <GameCard
              title="Draw & Guess"
              description="One draws, the other guesses the word."
              preview={<DrawGuessPreview />}
            />
          </Reveal>
          <Reveal delay={40}>
            <GameCard
              title="Would You Rather"
              description="Two options. See if you agree."
              preview={<WouldYouRatherPreview />}
            />
          </Reveal>
          <Reveal delay={100}>
            <GameCard
              title="Chess"
              description="A slower game for longer conversations."
              badge="Coming soon"
              preview={<ChessPreview />}
            />
          </Reveal>
          <Reveal delay={160}>
            <div className="flex h-full flex-col justify-between rounded-3xl border border-primary/25 bg-primary/[0.06] p-6">
              <div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <Sparkles className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-lg font-semibold tracking-tight">
                  Play while you chat
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Games open right inside your conversation - no extra tabs, no
                  downloads. Match with someone, then pick a game together.
                </p>
              </div>
              <Button asChild className="mt-6 w-full rounded-full">
                <Link href="/video">
                  Start a chat
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function GameCard({
  title,
  description,
  badge,
  preview,
}: {
  title: string;
  description: string;
  badge?: string;
  preview: React.ReactNode;
}) {
  return (
    <div className="flex h-full flex-col rounded-3xl border bg-card p-4">
      <div className="relative flex h-40 items-center justify-center overflow-hidden rounded-2xl border bg-secondary/25 p-3">
        {preview}
        {badge && (
          <span className="absolute top-2 right-2 rounded-full border bg-background/90 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
            {badge}
          </span>
        )}
      </div>
      <div className="mt-4 flex items-start justify-between gap-2 px-1 pb-1">
        <div>
          <h3 className="text-sm font-semibold">{title}</h3>
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>
        <ChevronRight
          className="mt-0.5 size-4 shrink-0 text-muted-foreground/50"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

function TicTacToePreview() {
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<"X" | "O">("X");
  const full = board.every(Boolean);

  const play = (index: number) => {
    if (board[index]) return;
    if (full) {
      setBoard(Array(9).fill(null));
      setTurn("X");
      return;
    }
    const next = [...board];
    next[index] = turn;
    setBoard(next);
    setTurn(turn === "X" ? "O" : "X");
  };

  return (
    <div className="space-y-2">
      <div className="grid w-32 grid-cols-3 gap-1">
        {board.map((cell, index) => (
          <button
            key={index}
            type="button"
            onClick={() => play(index)}
            aria-label={`Preview cell ${index + 1}`}
            className={cn(
              "flex aspect-square items-center justify-center rounded-md border bg-background/70 text-xs font-semibold transition-colors hover:bg-background",
              cell === "X" && "text-primary",
              cell === "O" && "text-sky-400",
            )}
          >
            {cell}
          </button>
        ))}
      </div>
      <div className="flex items-center justify-between text-[10px] text-muted-foreground">
        <span>{full ? "Draw - tap to reset" : `${turn}'s turn`}</span>
        <RotateCcw
          className="size-3 cursor-pointer hover:text-foreground"
          onClick={() => {
            setBoard(Array(9).fill(null));
            setTurn("X");
          }}
        />
      </div>
    </div>
  );
}

const RPS = ["Rock", "Paper", "Scissors"] as const;
type RpsMove = (typeof RPS)[number];

function rpsResult(you: RpsMove, them: RpsMove): string {
  if (you === them) return "Tie";
  const wins = you === "Rock" ? them === "Scissors" : you === "Paper" ? them === "Rock" : them === "Paper";
  return wins ? "You win" : "They win";
}

function RockPaperScissorsPreview() {
  const [result, setResult] = useState<{ you: RpsMove; them: RpsMove } | null>(null);

  return (
    <div className="w-full space-y-2.5 text-center">
      <div className="flex justify-center gap-1">
        {RPS.map((move) => (
          <button
            key={move}
            type="button"
            onClick={() =>
              setResult({ you: move, them: RPS[Math.floor(Math.random() * 3)] ?? "Rock" })
            }
            className={cn(
              "rounded-full border bg-background/70 px-2.5 py-1 text-[11px] font-medium transition-colors hover:bg-background",
              result?.you === move && "border-primary/40 bg-primary/10 text-primary",
            )}
          >
            {move}
          </button>
        ))}
      </div>
      <div className="mx-auto flex h-16 w-full max-w-[13rem] flex-col items-center justify-center rounded-xl border bg-background/60 px-2">
        {result ? (
          <>
            <p className="text-[11px] text-muted-foreground">
              You: {result.you} · Them: {result.them}
            </p>
            <p className="mt-0.5 text-xs font-semibold">
              {rpsResult(result.you, result.them)}
            </p>
          </>
        ) : (
          <p className="text-[11px] text-muted-foreground">Pick a move to try it</p>
        )}
      </div>
    </div>
  );
}

function DrawGuessPreview() {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="w-full space-y-2">
      <svg viewBox="0 0 120 70" className="mx-auto h-20 w-full max-w-[10rem]" aria-label="Rocket doodle">
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-foreground/70"
        >
          <path d="M60 10c10 8 14 22 12 34H48c-2-12 2-26 12-34Z" />
          <circle cx="60" cy="30" r="5" />
          <path d="M48 44 38 56l12-2M72 44l10 12-12-2M56 52c0 6 2 10 4 12 2-2 4-6 4-12" />
        </g>
      </svg>
      <div className="flex items-center justify-between gap-2 rounded-full border bg-background/70 px-2.5 py-1 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1">
          <Send className="size-2.5" />
          {revealed ? "The word was: rocket" : "guess: rocket?"}
        </span>
        <button
          type="button"
          onClick={() => setRevealed((value) => !value)}
          className="rounded-full border px-1.5 py-0.5 text-[9px] hover:bg-secondary"
        >
          {revealed ? "hide" : "reveal"}
        </button>
      </div>
    </div>
  );
}

const WYR_QUESTIONS = [
  { a: "Always have free pizza", b: "Always have free coffee" },
  { a: "Be able to fly", b: "Be able to turn invisible" },
  { a: "Live by the beach", b: "Live in the mountains" },
];

function WouldYouRatherPreview() {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<"a" | "b" | null>(null);
  const question = WYR_QUESTIONS[index % WYR_QUESTIONS.length];

  return (
    <div className="w-full space-y-1.5">
      {(["a", "b"] as const).map((key) => (
        <button
          key={key}
          type="button"
          onClick={() => setChoice(key)}
          className={cn(
            "relative flex w-full items-center justify-center rounded-xl border bg-background/70 px-2 py-2 text-[10px] font-medium leading-tight transition-colors hover:bg-background",
            choice === key && "border-primary/40 bg-primary/10 text-primary",
          )}
        >
          {question?.[key]}
          {choice === key && (
            <Check className="absolute top-0.5 right-1 size-2.5 text-primary" />
          )}
        </button>
      ))}
      <button
        type="button"
        onClick={() => {
          setIndex((value) => value + 1);
          setChoice(null);
        }}
        className="mx-auto flex items-center gap-0.5 text-[9px] text-muted-foreground hover:text-foreground"
      >
        next question
        <ChevronRight className="size-2.5" />
      </button>
    </div>
  );
}

function ChessPreview() {
  const pieces: Record<number, string> = { 0: "♜", 4: "♚", 27: "♟", 36: "♙", 60: "♔" };
  return (
    <div className="grid w-28 grid-cols-8 overflow-hidden rounded-md border opacity-80">
      {Array.from({ length: 64 }, (_, index) => {
        const dark = (Math.floor(index / 8) + (index % 8)) % 2 === 1;
        return (
          <span
            key={index}
            className={cn(
              "flex aspect-square items-center justify-center text-[7px] leading-none",
              dark ? "bg-secondary" : "bg-background",
            )}
          >
            {pieces[index] ?? ""}
          </span>
        );
      })}
    </div>
  );
}
