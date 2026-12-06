import { Gamepad2, Users, Video } from "lucide-react";

import { Reveal } from "@/components/landing/reveal";
import { SectionHeading } from "@/components/landing/section-heading";

const steps = [
  {
    number: "01",
    title: "Get started",
    description:
      "Open OMGTV, allow your camera and microphone, and choose video or text chat.",
    icon: Video,
  },
  {
    number: "02",
    title: "Meet someone new",
    description:
      "Get matched with another person and start a real-time conversation. Skip whenever you want.",
    icon: Users,
  },
  {
    number: "03",
    title: "Chat, play & connect",
    description:
      "Keep talking, challenge each other to a game, and see where the conversation goes.",
    icon: Gamepad2,
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-title"
      className="border-t border-border/60"
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <Reveal>
          <SectionHeading
            id="how-it-works-title"
            eyebrow="How it works"
            title="Three steps. Endless possibilities."
            description="No profile to build, no feed to scroll. Just a person on the other side."
          />
        </Reveal>

        <div className="relative mt-12 grid gap-6 md:grid-cols-3 md:gap-4">
          <div
            aria-hidden="true"
            className="absolute top-16 right-[16%] left-[16%] hidden border-t border-dashed border-border md:block"
          />
          {steps.map((step, index) => (
            <Reveal key={step.number} delay={index * 90}>
              <div className="relative flex h-full flex-col rounded-3xl border bg-card p-6">
                <div className="flex items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <step.icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-2xl font-semibold tracking-tight text-muted-foreground/40">
                    {step.number}
                  </span>
                </div>
                <h3 className="mt-6 text-lg font-semibold tracking-tight">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
