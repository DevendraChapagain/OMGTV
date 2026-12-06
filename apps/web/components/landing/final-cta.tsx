import Link from "next/link";
import { Gamepad2, Video } from "lucide-react";

import { Reveal } from "@/components/landing/reveal";
import { Button } from "@/components/ui/button";

export function FinalCTASection() {
  return (
    <section aria-labelledby="cta-title" className="border-t border-border/60">
      <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] border border-primary/25 bg-card px-6 py-14 text-center sm:px-12 sm:py-20">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-32 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-primary/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-40 surface-dots opacity-20 [mask-image:linear-gradient(to_top,black,transparent)]"
            />

            <div className="relative">
              <h2
                id="cta-title"
                className="mx-auto max-w-2xl text-balance text-3xl font-semibold tracking-[-0.04em] sm:text-5xl"
              >
                Someone new is just one click away.
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-pretty leading-relaxed text-muted-foreground">
                Start a conversation, challenge someone to a game, and see where
                the moment takes you.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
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
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
