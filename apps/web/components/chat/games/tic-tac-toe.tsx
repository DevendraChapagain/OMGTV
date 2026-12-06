"use client";

import { RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { tttWinner, type UseGamesResult } from "@/hooks/use-games";
import { cn } from "@/lib/utils";

export function TicTacToe({ games }: { games: UseGamesResult }) {
  const { ttt, role } = games.state;
  if (!role) return null;

  const peerRole = role === "host" ? "guest" : "host";
  const myMark = role === "host" ? "X" : "O";
  const winner = tttWinner(ttt.board);
  const full = ttt.board.every(Boolean);
  const finished = winner !== null || full;
  const myTurn = ttt.turn === role && !finished;

  const status = winner
    ? winner === role
      ? "You won this round! 🎉"
      : "They won this round."
    : full
      ? "It's a draw."
      : myTurn
        ? `Your turn (${myMark})`
        : "Waiting for them…";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-2xl border bg-secondary/40 px-4 py-2.5 text-sm">
        <span className="font-medium">
          You <span className="tabular-nums">{ttt.wins[role]}</span>
        </span>
        <span className="text-xs text-muted-foreground">Round {ttt.round + 1}</span>
        <span className="font-medium">
          <span className="tabular-nums">{ttt.wins[peerRole]}</span> Them
        </span>
      </div>

      <div className="mx-auto grid max-w-xs grid-cols-3 gap-2">
        {ttt.board.map((cell, index) => {
          const winningLine = winner ? isWinningCell(ttt.board, index) : false;
          return (
            <button
              key={index}
              type="button"
              onClick={() => games.send({ type: "move", cell: index })}
              disabled={!myTurn || cell !== null}
              aria-label={`Cell ${index + 1}${cell ? `: ${cell}` : ""}`}
              className={cn(
                "flex aspect-square items-center justify-center rounded-2xl border bg-card text-3xl font-semibold transition-colors",
                cell === null && myTurn && "hover:bg-secondary",
                winningLine && "border-success/50 bg-success/10",
                cell === "X" && "text-primary",
                cell === "O" && "text-sky-600 dark:text-sky-400",
              )}
            >
              {cell}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{status}</p>
        {finished && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="rounded-full"
            onClick={() => games.send({ type: "restart" })}
          >
            <RotateCcw className="size-3.5" />
            Play again
          </Button>
        )}
      </div>
    </div>
  );
}

function isWinningCell(board: ("X" | "O" | null)[], index: number): boolean {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  return lines.some((line) => {
    if (!line.includes(index)) return false;
    const [a, b, c] = line;
    if (a === undefined || b === undefined || c === undefined) return false;
    const value = board[a];
    return value !== null && value === board[b] && value === board[c];
  });
}
