import {
  Ban,
  Camera,
  Flag,
  Gamepad2,
  Mic,
  MoreHorizontal,
  PhoneOff,
  Send,
  SkipForward,
  Smile,
} from "lucide-react";

import { Reveal } from "@/components/landing/reveal";
import { SectionHeading } from "@/components/landing/section-heading";

export function ExperiencePreview() {
  return (
    <section
      id="experience"
      aria-labelledby="experience-title"
      className="border-t border-border/60"
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <Reveal>
          <SectionHeading
            id="experience-title"
            eyebrow="The product"
            title="See who's out there."
            description="One click is all it takes to start a conversation with someone new. Video, text, games, and safety controls live in the same place."
          />
        </Reveal>

        <Reveal delay={100} className="mt-10">
          <div className="rounded-[2rem] border border-border/70 bg-card p-2 shadow-2xl sm:p-3">
            <div className="overflow-hidden rounded-3xl border border-border/70 bg-background">
              <div className="flex items-center justify-between gap-3 border-b border-border/60 px-4 py-2.5">
                <span className="rounded-full bg-secondary px-3 py-1 text-[11px] text-muted-foreground">
                  omgtv / video
                </span>
                <span className="flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-2.5 py-1 text-[11px] font-medium text-success">
                  <span className="size-1.5 rounded-full bg-success animate-live-pulse" />
                  Live preview
                </span>
              </div>

              <div className="grid lg:grid-cols-[minmax(0,1fr)_320px]">
                {/* Video stage */}
                <div className="relative z-0 aspect-video overflow-hidden bg-gradient-to-br from-primary/20 via-zinc-950 to-sky-500/10 lg:aspect-auto lg:min-h-[24rem]">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="flex size-20 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-xl font-semibold text-white/85 sm:size-24">
                      VF
                    </span>
                  </div>

                  <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-2.5 py-1 text-[11px] text-white/85">
                    <span className="size-1.5 rounded-full bg-success" />
                    Connected
                  </span>

                  <span
                    className="absolute top-3 right-3 flex items-center gap-1.5"
                    aria-hidden="true"
                  >
                    <span className="flex size-7 items-center justify-center rounded-full border border-white/10 bg-black/40 text-white/70">
                      <Flag className="size-3.5" />
                    </span>
                    <span className="flex size-7 items-center justify-center rounded-full border border-white/10 bg-black/40 text-white/70">
                      <Ban className="size-3.5" />
                    </span>
                  </span>

                  <div className="absolute right-3 bottom-16 aspect-[4/3] w-24 overflow-hidden rounded-xl border border-white/15 bg-gradient-to-br from-secondary to-zinc-900 sm:w-32">
                    <div className="flex h-full items-center justify-center">
                      <span className="flex size-8 items-center justify-center rounded-full bg-white/[0.07] text-[10px] font-semibold text-white/75">
                        QC
                      </span>
                    </div>
                    <span className="absolute top-1 right-1 rounded bg-black/50 px-1 py-0.5 text-[9px] text-white/70">
                      You
                    </span>
                  </div>

                  <div
                    className="absolute inset-x-3 bottom-3 flex items-center justify-center gap-1.5 rounded-full border border-white/10 bg-black/45 p-1.5 backdrop-blur-sm"
                    aria-hidden="true"
                  >
                    <MockControl icon={Mic} label="Mute" />
                    <MockControl icon={Camera} label="Camera" />
                    <MockControl icon={Gamepad2} label="Games" />
                    <MockControl icon={SkipForward} label="Next" />
                    <span className="flex size-8 items-center justify-center rounded-full bg-destructive/90 text-white">
                      <PhoneOff className="size-3.5" />
                    </span>
                  </div>
                </div>

                {/* Chat panel */}
                <div className="flex flex-col border-t border-border/60 bg-card lg:border-t-0 lg:border-l">
                  <div className="flex items-center justify-between gap-2 border-b border-border/60 px-4 py-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold">
                        VF
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">
                          Velvet Fox
                        </span>
                        <span className="flex items-center gap-1 text-[10px] text-success">
                          <span className="size-1 rounded-full bg-success" />
                          Online
                        </span>
                      </span>
                    </div>
                    <MoreHorizontal
                      className="size-4 text-muted-foreground"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="flex flex-1 flex-col gap-2.5 px-4 py-4 text-xs">
                    <p className="mx-auto rounded-full border bg-secondary/50 px-3 py-1 text-center text-[10px] text-muted-foreground">
                      Messages are live and never stored.
                    </p>
                    <ChatBubble side="left">ok but your rocket drawing was amazing</ChatBubble>
                    <ChatBubble side="right">right? i have hidden talents</ChatBubble>
                    <ChatBubble side="left">haha teach me</ChatBubble>
                    <span className="flex w-fit items-center gap-1.5 rounded-2xl rounded-bl-sm bg-secondary px-3 py-2">
                      <span className="typing-dot size-1 rounded-full bg-muted-foreground" />
                      <span className="typing-dot size-1 rounded-full bg-muted-foreground" />
                      <span className="typing-dot size-1 rounded-full bg-muted-foreground" />
                      <span className="ml-1 text-[10px] text-muted-foreground">
                        typing
                      </span>
                    </span>
                  </div>

                  <div className="border-t border-border/60 p-3">
                    <div
                      className="flex items-center gap-2 rounded-full border bg-background px-3 py-2 text-xs text-muted-foreground"
                      aria-hidden="true"
                    >
                      <Smile className="size-4" />
                      <span className="flex-1">Type a message…</span>
                      <span className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Send className="size-3" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <p className="mt-4 text-center text-xs text-muted-foreground">
            A real 1:1 session: video, chat, games, and safety controls in one
            place.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

function MockControl({
  icon: Icon,
  label,
}: {
  icon: typeof Mic;
  label: string;
}) {
  return (
    <span
      className="flex size-8 items-center justify-center rounded-full bg-white/10 text-white/80"
      title={label}
    >
      <Icon className="size-3.5" />
    </span>
  );
}

function ChatBubble({
  side,
  children,
}: {
  side: "left" | "right";
  children: React.ReactNode;
}) {
  return (
    <span
      className={
        side === "left"
          ? "w-fit max-w-[85%] rounded-2xl rounded-bl-sm bg-secondary px-3 py-2 leading-relaxed"
          : "w-fit max-w-[85%] self-end rounded-2xl rounded-br-sm bg-primary px-3 py-2 leading-relaxed text-primary-foreground"
      }
    >
      {children}
    </span>
  );
}
