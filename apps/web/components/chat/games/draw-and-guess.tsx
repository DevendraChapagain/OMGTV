"use client";

import { useEffect, useRef, useState } from "react";
import type { DrawStroke } from "@omgtv/shared/types";
import { Eraser, Eye, Send, Shuffle, SkipForward, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { UseGamesResult } from "@/hooks/use-games";
import { cn } from "@/lib/utils";

const COLORS = ["#111827", "#ef4444", "#2563eb", "#16a34a", "#f59e0b"];
const WIDTHS = [3, 6, 12];

export function DrawAndGuess({ games }: { games: UseGamesResult }) {
  const { draw, role } = games.state;
  const [color, setColor] = useState(COLORS[0] ?? "#111827");
  const [width, setWidth] = useState(WIDTHS[1] ?? 6);
  const [guess, setGuess] = useState("");

  if (!role) return null;

  const peerRole = role === "host" ? "guest" : "host";
  const isDrawer = draw.drawer === role;

  const handleStroke = (stroke: DrawStroke) => {
    games.send({ type: "stroke", stroke });
  };

  const endRound = (guesserWon: boolean) => {
    if (!draw.word) return;
    games.send({
      type: "round-end",
      word: draw.word,
      winner: guesserWon ? "guesser" : null,
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-2xl border bg-secondary/40 px-4 py-2.5 text-sm">
        <span className="font-medium">
          You <span className="tabular-nums">{draw.scores[role]}</span>
        </span>
        <span className="text-xs text-muted-foreground">Round {draw.round}</span>
        <span className="font-medium">
          <span className="tabular-nums">{draw.scores[peerRole]}</span> Them
        </span>
      </div>

      {isDrawer ? (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-primary/5 px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <span className="text-xs text-muted-foreground">Draw:</span>
            <span className="truncate text-sm font-semibold uppercase tracking-wide">
              {draw.word ?? "…"}
            </span>
          </div>
          {!draw.roundEnd && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="rounded-full text-xs"
              onClick={games.changeWord}
            >
              <Shuffle className="size-3.5" />
              Change
            </Button>
          )}
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-2xl border bg-secondary/40 px-4 py-2.5 text-sm">
          <Eye className="size-4 text-muted-foreground" />
          <span className="text-muted-foreground">
            {draw.roundEnd
              ? "Round over."
              : "They're drawing. Guess the word!"}
          </span>
        </div>
      )}

      <DrawCanvas
        strokes={draw.strokes}
        disabled={!isDrawer || draw.roundEnd !== null}
        color={color}
        width={width}
        onStroke={handleStroke}
      />

      {isDrawer && !draw.roundEnd && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {COLORS.map((swatch) => (
              <button
                key={swatch}
                type="button"
                onClick={() => setColor(swatch)}
                aria-label={`Color ${swatch}`}
                className={cn(
                  "size-6 rounded-full border-2 border-card ring-1 transition-transform",
                  color === swatch
                    ? "scale-110 ring-foreground/40"
                    : "ring-border",
                )}
                style={{ backgroundColor: swatch }}
              />
            ))}
            <span className="mx-1 h-5 w-px bg-border" />
            {WIDTHS.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setWidth(size)}
                aria-label={`Brush width ${size}`}
                className={cn(
                  "flex size-6 items-center justify-center rounded-full border transition-colors",
                  width === size
                    ? "border-foreground/40 bg-secondary"
                    : "border-border",
                )}
              >
                <span
                  className="rounded-full bg-foreground"
                  style={{ width: size / 2 + 2, height: size / 2 + 2 }}
                />
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="rounded-full text-xs"
              onClick={() => games.send({ type: "clear" })}
            >
              <Eraser className="size-3.5" />
              Clear
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="rounded-full text-xs"
              onClick={() => endRound(false)}
            >
              <SkipForward className="size-3.5" />
              Skip
            </Button>
            <Button
              type="button"
              size="sm"
              className="rounded-full text-xs"
              onClick={() => endRound(true)}
              disabled={draw.guesses.length === 0}
            >
              <Trophy className="size-3.5" />
              Guessed it
            </Button>
          </div>
        </div>
      )}

      {draw.guesses.length > 0 && (
        <div className="max-h-28 space-y-1 overflow-y-auto rounded-2xl border bg-secondary/20 p-2">
          {draw.guesses.map((item) => (
            <p key={item.id} className="text-xs">
              <span className="font-medium">
                {item.from === role ? "You" : "Them"}:
              </span>{" "}
              <span className="text-muted-foreground">{item.text}</span>
            </p>
          ))}
        </div>
      )}

      {draw.roundEnd ? (
        <div className="space-y-3 rounded-2xl border bg-card p-4 text-center">
          <p className="text-sm text-muted-foreground">The word was</p>
          <p className="text-lg font-semibold uppercase tracking-wide">
            {draw.roundEnd.word}
          </p>
          <p className="text-sm">
            {draw.roundEnd.winner
              ? draw.roundEnd.winner === role
                ? "You guessed it! 🎉"
                : "They guessed it."
              : "Nobody got it this time."}
          </p>
          <Button
            type="button"
            size="sm"
            className="rounded-full"
            onClick={() => games.send({ type: "next-round", round: draw.round })}
          >
            Next round
          </Button>
        </div>
      ) : (
        !isDrawer && (
          <form
            className="flex items-center gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              const text = guess.trim();
              if (!text) return;
              games.send({ type: "guess", id: crypto.randomUUID(), text });
              setGuess("");
            }}
          >
            <Input
              value={guess}
              onChange={(event) => setGuess(event.target.value)}
              placeholder="Type your guess…"
              maxLength={200}
              className="rounded-full"
            />
            <Button
              type="submit"
              size="icon"
              className="size-10 shrink-0 rounded-full"
              disabled={!guess.trim()}
              aria-label="Send guess"
            >
              <Send className="size-4" />
            </Button>
          </form>
        )
      )}
    </div>
  );
}

function DrawCanvas({
  strokes,
  disabled,
  color,
  width,
  onStroke,
}: {
  strokes: DrawStroke[];
  disabled: boolean;
  color: string;
  width: number;
  onStroke: (stroke: DrawStroke) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paintedRef = useRef(0);
  const drawingRef = useRef(false);
  const lastSentRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    if (strokes.length < paintedRef.current) {
      context.clearRect(0, 0, canvas.width, canvas.height);
      paintedRef.current = 0;
    }

    for (let index = paintedRef.current; index < strokes.length; index++) {
      const stroke = strokes[index];
      if (stroke) paintStroke(context, stroke);
    }
    paintedRef.current = strokes.length;
  }, [strokes]);

  const pointOf = (
    event: React.PointerEvent<HTMLCanvasElement>,
  ): { x: number; y: number } => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)),
    };
  };

  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={500}
      className={cn(
        "aspect-[8/5] w-full touch-none rounded-2xl border bg-white",
        disabled ? "cursor-default" : "cursor-crosshair",
      )}
      onPointerDown={(event) => {
        if (disabled) return;
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // Synthetic events and some browsers don't support capture.
        }
        const point = pointOf(event);
        drawingRef.current = true;
        lastSentRef.current = point;
        onStroke({
          x0: point.x,
          y0: point.y,
          x1: point.x,
          y1: point.y,
          color,
          width,
        });
      }}
      onPointerMove={(event) => {
        if (!drawingRef.current || disabled) return;
        const point = pointOf(event);
        const last = lastSentRef.current;
        if (!last) return;
        const distance = Math.hypot(point.x - last.x, point.y - last.y);
        // Sample segments so we stay well under the relay rate limit.
        if (distance < 0.02) return;
        onStroke({
          x0: last.x,
          y0: last.y,
          x1: point.x,
          y1: point.y,
          color,
          width,
        });
        lastSentRef.current = point;
      }}
      onPointerUp={() => {
        drawingRef.current = false;
        lastSentRef.current = null;
      }}
      onPointerCancel={() => {
        drawingRef.current = false;
        lastSentRef.current = null;
      }}
    />
  );
}

function paintStroke(context: CanvasRenderingContext2D, stroke: DrawStroke) {
  const { width: canvasWidth, height: canvasHeight } = context.canvas;
  const x0 = stroke.x0 * canvasWidth;
  const y0 = stroke.y0 * canvasHeight;
  const x1 = stroke.x1 * canvasWidth;
  const y1 = stroke.y1 * canvasHeight;

  context.strokeStyle = stroke.color;
  context.fillStyle = stroke.color;
  context.lineWidth = stroke.width;
  context.lineCap = "round";
  context.lineJoin = "round";

  if (Math.hypot(x1 - x0, y1 - y0) < 0.5) {
    context.beginPath();
    context.arc(x0, y0, stroke.width / 2, 0, Math.PI * 2);
    context.fill();
    return;
  }

  context.beginPath();
  context.moveTo(x0, y0);
  context.lineTo(x1, y1);
  context.stroke();
}
