import { Clock, Gamepad2, ShieldCheck, UserRound } from "lucide-react";

import { Reveal } from "@/components/landing/reveal";
import { SectionHeading } from "@/components/landing/section-heading";

const reasons = [
  {
    icon: UserRound,
    title: "Real people, real time",
    description:
      "No feed, no followers, no algorithm deciding who you meet. Just a live one-to-one conversation.",
  },
  {
    icon: Gamepad2,
    title: "Something to do together",
    description:
      "Games turn small talk into shared moments. A quick round of Tic-Tac-Toe says more than 'hi'.",
  },
  {
    icon: ShieldCheck,
    title: "You stay in control",
    description:
      "Report, block, or leave instantly. Camera and microphone stay off until you allow them.",
  },
  {
    icon: Clock,
    title: "No hoops to jump through",
    description:
      "No account, no download, no profile to fill in. Open the page and start when you're ready.",
  },
];

export function WhyOmgTvSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="scroll-mt-24 border-t border-border/60 bg-secondary/20"
    >
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Reveal>
            <SectionHeading
              id="about-title"
              eyebrow="Why OMGTV"
              title="A different way to meet the world."
              description="Random chat works best when it feels effortless - and when there's something to do besides saying hello."
            />
            <div className="mt-7 inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-xs text-muted-foreground">
              <span className="size-1.5 rounded-full bg-success" />
              Built for spontaneous conversations
            </div>
          </Reveal>
        </div>

        <div className="divide-y divide-border/60 border-y border-border/60">
          {reasons.map((reason, index) => (
            <Reveal key={reason.title} delay={index * 60}>
              <div className="group flex gap-5 py-7">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl border bg-card text-primary transition-colors group-hover:border-primary/30 group-hover:bg-primary/[0.06]">
                  <reason.icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs text-muted-foreground/50">
                      0{index + 1}
                    </span>
                    <h3 className="font-semibold tracking-tight">
                      {reason.title}
                    </h3>
                  </div>
                  <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
                    {reason.description}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
