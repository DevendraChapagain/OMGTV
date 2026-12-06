import Link from "next/link";
import {
  Camera,
  Check,
  Gamepad2,
  Globe2,
  Mic,
  Play,
  Video,
} from "lucide-react";

import { Reveal } from "@/components/landing/reveal";
import { Button } from "@/components/ui/button";

const trustPoints = ["No sign-up", "Free to use", "Runs in your browser"];

export function HeroSection() {
  return (
    <section id="top" className="relative scroll-mt-24 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[36rem] surface-dots opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-48 left-1/2 h-96 w-[48rem] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl"
      />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 px-4 pt-14 pb-16 sm:px-6 sm:pt-20 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pt-24 lg:pb-24">
        <Reveal>
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-primary">
            Meet. Chat. Play. Connect.
          </p>
          <h1 className="mt-4 text-balance text-4xl font-semibold tracking-[-0.045em] sm:text-5xl lg:text-6xl">
            Your next great conversation starts here.
          </h1>
          <p className="mt-5 max-w-xl text-pretty leading-relaxed text-muted-foreground sm:text-lg">
            Connect face-to-face with people around the world. Discover new
            perspectives, share laughs, and play interactive games together.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" className="rounded-full px-7">
              <Link href="/video">
                <Video className="size-4" />
                Start video chat
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-full px-6"
            >
              <a href="#games">
                <Gamepad2 className="size-4" />
                Explore games
              </a>
            </Button>
          </div>

          <ul className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
            {trustPoints.map((point) => (
              <li key={point} className="flex items-center gap-1.5">
                <Check className="size-3.5 text-success" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={120} className="lg:pl-4">
          <HeroVisual />
        </Reveal>
      </div>
    </section>
  );
}

function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-md pb-10 sm:max-w-lg lg:max-w-none">
      {/* Remote participant */}
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border/70 bg-gradient-to-br from-primary/25 via-card to-sky-500/10 shadow-2xl">
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="flex size-24 items-center justify-center rounded-full border border-white/15 bg-white/[0.07] text-2xl font-semibold tracking-tight text-foreground/90 backdrop-blur-sm sm:size-28">
            VF
          </span>
        </div>

        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-2.5 py-1 text-[11px] font-medium text-white/90">
          <span className="size-1.5 rounded-full bg-success animate-live-pulse" />
          Connected · 1:1
        </span>

        <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/40 px-2 py-1 text-[11px] text-white/70">
          <Globe2 className="size-3" aria-hidden="true" />
          Nepal
        </span>

        <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
          <span className="rounded-lg bg-black/45 px-2.5 py-1.5 text-xs font-medium text-white/90 backdrop-blur-sm">
            Velvet Fox
          </span>
          <span className="flex items-center gap-1.5" aria-hidden="true">
            <span className="flex size-7 items-center justify-center rounded-full border border-white/10 bg-black/40 text-white/80">
              <Mic className="size-3.5" />
            </span>
            <span className="flex size-7 items-center justify-center rounded-full border border-white/10 bg-black/40 text-white/80">
              <Camera className="size-3.5" />
            </span>
          </span>
        </div>
      </div>

      {/* Local preview */}
      <div className="absolute -bottom-2 -left-2 flex aspect-[4/3] w-28 flex-col justify-between rounded-2xl border border-border/80 bg-gradient-to-br from-secondary to-card p-2 shadow-xl sm:-left-6 sm:w-36 sm:p-2.5">
        <div className="flex justify-end">
          <span className="rounded bg-black/40 px-1.5 py-0.5 text-[9px] font-medium text-white/80">
            You
          </span>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <span className="flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-xs font-semibold text-foreground/80 sm:size-11 sm:text-sm">
            QC
          </span>
        </div>
        <div className="flex justify-center gap-1 text-muted-foreground" aria-hidden="true">
          <Mic className="size-3" />
          <Camera className="size-3" />
        </div>
      </div>

      {/* Floating chat message */}
      <div className="absolute -top-5 -left-4 hidden w-56 rounded-2xl rounded-bl-sm border border-border/80 bg-card/95 p-3 text-xs leading-relaxed shadow-xl backdrop-blur sm:block">
        <span className="flex items-center gap-1.5 text-[10px] font-medium text-muted-foreground">
          <span className="size-1.5 rounded-full bg-primary" />
          Velvet Fox
        </span>
        <p className="mt-1.5 text-foreground/90">
          ok but your rocket drawing was actually amazing
        </p>
      </div>

      {/* Floating game invite */}
      <div className="absolute right-0 -bottom-4 hidden items-center gap-3 rounded-2xl border border-border/80 bg-card/95 p-2.5 pr-3.5 shadow-xl backdrop-blur sm:flex">
        <div className="grid grid-cols-3 gap-0.5 rounded-lg bg-secondary/70 p-1.5 text-[10px] font-semibold leading-none">
          <span className="flex size-4 items-center justify-center text-primary">X</span>
          <span className="flex size-4 items-center justify-center text-sky-400">O</span>
          <span className="flex size-4 items-center justify-center text-primary">X</span>
          <span className="flex size-4 items-center justify-center text-sky-400">O</span>
          <span className="flex size-4 items-center justify-center text-primary">X</span>
          <span className="flex size-4 items-center justify-center" />
          <span className="flex size-4 items-center justify-center text-sky-400">O</span>
          <span className="flex size-4 items-center justify-center" />
          <span className="flex size-4 items-center justify-center" />
        </div>
        <span>
          <span className="block text-[10px] text-muted-foreground">
            Game invite
          </span>
          <span className="flex items-center gap-1 text-xs font-medium">
            Tic-Tac-Toe
            <Play className="size-3 text-primary" aria-hidden="true" />
          </span>
        </span>
      </div>
    </div>
  );
}
