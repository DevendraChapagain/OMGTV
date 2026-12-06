"use client";

import { useEffect, useState } from "react";
import { Loader2, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

export function WaitingState({
  onCancel,
  filters,
  variant = "light",
}: {
  onCancel: () => void;
  filters: string[];
  variant?: "light" | "dark";
}) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setSeconds((value) => value + 1), 1_000);
    return () => clearInterval(timer);
  }, []);

  const dark = variant === "dark";

  return (
    <div className="flex h-full min-h-[22rem] flex-col items-center justify-center px-6 py-10 text-center">
      <div className="relative flex size-28 items-center justify-center">
        <span
          className={cn(
            "absolute inset-0 rounded-full border animate-pulse-ring",
            dark ? "border-white/15" : "border-border",
          )}
        />
        <span
          className={cn(
            "absolute inset-4 rounded-full border animate-pulse-ring [animation-delay:0.7s]",
            dark ? "border-white/15" : "border-border",
          )}
        />
        <span
          className={cn(
            "relative flex size-16 items-center justify-center rounded-2xl border",
            dark
              ? "border-white/10 bg-white/[0.06] text-white/80"
              : "bg-background text-primary",
          )}
        >
          <Users className="size-6" />
        </span>
      </div>

      <p
        className={cn(
          "mt-5 text-lg font-semibold tracking-tight",
          dark && "text-white",
        )}
      >
        Looking for someone…
      </p>
      <p
        className={cn(
          "mt-1.5 flex items-center gap-2 text-sm",
          dark ? "text-white/50" : "text-muted-foreground",
        )}
      >
        <Loader2 className="size-3.5 animate-spin" />
        Waiting {formatDuration(seconds)} · keep this tab open
      </p>

      {filters.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
          {filters.map((filter) => (
            <span
              key={filter}
              className={cn(
                "rounded-full border px-2.5 py-1 text-xs",
                dark
                  ? "border-white/10 bg-white/[0.06] text-white/60"
                  : "bg-secondary text-muted-foreground",
              )}
            >
              {filter}
            </span>
          ))}
        </div>
      )}

      <Button
        type="button"
        variant="outline"
        size="sm"
        className={cn(
          "mt-6 rounded-full",
          dark && "border-white/15 bg-transparent text-white hover:bg-white/10 hover:text-white",
        )}
        onClick={onCancel}
      >
        Cancel search
      </Button>
    </div>
  );
}
