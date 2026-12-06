import {
  Camera,
  Gamepad2,
  Globe2,
  MessageCircle,
  ShieldCheck,
  Video,
} from "lucide-react";

import { Reveal } from "@/components/landing/reveal";
import { SectionHeading } from "@/components/landing/section-heading";
import { cn } from "@/lib/utils";

export function FeaturesSection() {
  return (
    <section
      id="features"
      aria-labelledby="features-title"
      className="border-t border-border/60 scroll-mt-24"
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <Reveal>
          <SectionHeading
            id="features-title"
            eyebrow="Features"
            title="Everything you need to connect."
            description="Built for quick, real conversations - not for collecting profiles."
          />
        </Reveal>

        <div className="mt-12 grid gap-3 lg:grid-cols-6">
          <Reveal className="lg:col-span-3">
            <FeatureCard
              icon={Video}
              title="Instant video chat"
              description="Connect face-to-face with people around the world, with camera and mic controls always at hand."
              accent="from-primary/20 via-transparent"
            >
              <div className="grid grid-cols-2 gap-2">
                <MiniPane initials="VF" label="Velvet Fox" tone="primary" />
                <MiniPane initials="QC" label="You" tone="secondary" />
              </div>
            </FeatureCard>
          </Reveal>

          <Reveal delay={80} className="lg:col-span-3">
            <FeatureCard
              icon={MessageCircle}
              title="Live text chat"
              description="Type alongside a video call or skip the camera entirely in text-only mode."
              accent="from-sky-500/15 via-transparent"
            >
              <div className="space-y-2 text-xs">
                <span className="block w-fit rounded-2xl rounded-bl-sm bg-secondary px-3 py-2">
                  hey, where are you from?
                </span>
                <span className="ml-auto block w-fit rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-primary-foreground">
                  Nepal - you?
                </span>
                <span className="block w-fit rounded-2xl rounded-bl-sm bg-secondary px-3 py-2">
                  Brazil 🌎
                </span>
              </div>
            </FeatureCard>
          </Reveal>

          <Reveal delay={40} className="lg:col-span-2">
            <FeatureCard
              icon={Globe2}
              title="Global connections"
              description="Narrow matches by language or country when you want a conversation closer to home."
            >
              <div className="flex flex-wrap gap-1.5 text-[11px]">
                {["English", "Nepali", "Hindi", "Spanish", "Japanese", "+ more"].map(
                  (item) => (
                    <span
                      key={item}
                      className="rounded-full border bg-secondary/50 px-2.5 py-1 text-muted-foreground"
                    >
                      {item}
                    </span>
                  ),
                )}
              </div>
            </FeatureCard>
          </Reveal>

          <Reveal delay={120} className="lg:col-span-2">
            <FeatureCard
              icon={Gamepad2}
              title="Interactive games"
              description="Tic-Tac-Toe, Rock Paper Scissors, Draw & Guess, and Would You Rather - inside the chat."
            >
              <div className="grid grid-cols-3 gap-1 text-sm font-semibold" aria-hidden="true">
                {["X", "O", "X", "O", "X", "", "O", "", ""].map((cell, index) => (
                  <span
                    key={index}
                    className={cn(
                      "flex aspect-square items-center justify-center rounded-lg border bg-secondary/40",
                      cell === "X" && "text-primary",
                      cell === "O" && "text-sky-400",
                    )}
                  >
                    {cell}
                  </span>
                ))}
              </div>
            </FeatureCard>
          </Reveal>

          <Reveal delay={160} className="lg:col-span-2">
            <FeatureCard
              icon={ShieldCheck}
              title="Privacy controls"
              description="Report, block, or end a conversation instantly. You decide what stays on."
            >
              <div className="space-y-1.5 text-[11px]">
                {[
                  { icon: Camera, label: "Camera & mic", on: true },
                  { icon: ShieldCheck, label: "Report & block", on: true },
                  { icon: MessageCircle, label: "Chat history", on: false },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between rounded-lg border bg-secondary/40 px-2.5 py-1.5"
                  >
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <row.icon className="size-3" aria-hidden="true" />
                      {row.label}
                    </span>
                    <span
                      className={cn(
                        "relative h-3.5 w-6 rounded-full",
                        row.on ? "bg-primary" : "bg-muted-foreground/30",
                      )}
                      aria-hidden="true"
                    >
                      <span
                        className={cn(
                          "absolute top-0.5 size-2.5 rounded-full bg-white",
                          row.on ? "right-0.5" : "left-0.5",
                        )}
                      />
                    </span>
                  </div>
                ))}
              </div>
            </FeatureCard>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  description,
  accent,
  children,
}: {
  icon: typeof Video;
  title: string;
  description: string;
  accent?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-3xl border bg-card p-6">
      {accent && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b ${accent} to-transparent`}
        />
      )}
      <span className="relative flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <h3 className="relative mt-5 font-semibold tracking-tight">{title}</h3>
      <p className="relative mt-1.5 text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      <div className="relative mt-5 flex-1">{children}</div>
    </div>
  );
}

function MiniPane({
  initials,
  label,
  tone,
}: {
  initials: string;
  label: string;
  tone: "primary" | "secondary";
}) {
  return (
    <div
      className={cn(
        "relative flex aspect-video items-center justify-center overflow-hidden rounded-xl border",
        tone === "primary"
          ? "bg-gradient-to-br from-primary/25 via-card to-sky-500/10"
          : "bg-gradient-to-br from-secondary to-card",
      )}
    >
      <span className="flex size-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-[10px] font-semibold text-foreground/75">
        {initials}
      </span>
      <span className="absolute bottom-1.5 left-1.5 rounded bg-black/40 px-1.5 py-0.5 text-[9px] text-white/80">
        {label}
      </span>
    </div>
  );
}
