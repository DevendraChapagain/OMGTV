import Link from "next/link";
import {
  Ban,
  BookOpen,
  Camera,
  Flag,
  Lock,
  PhoneOff,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

import { Reveal } from "@/components/landing/reveal";
import { SectionHeading } from "@/components/landing/section-heading";

const controls = [
  {
    icon: Flag,
    title: "Report inappropriate users",
    description:
      "Reporting ends the conversation immediately and sends a pseudonymous record for review.",
  },
  {
    icon: Ban,
    title: "Block users",
    description:
      "Blocking prevents re-matching with the same person for a while - no explanation needed.",
  },
  {
    icon: PhoneOff,
    title: "End conversations instantly",
    description:
      "One tap ends the chat. Nothing is stored, and you can move on with one more.",
  },
  {
    icon: Camera,
    title: "Camera & microphone permissions",
    description:
      "Your browser controls access. Media only turns on when you allow it.",
  },
  {
    icon: BookOpen,
    title: "Community guidelines",
    description:
      "Clear expectations for behaviour keep random chat usable for everyone.",
  },
  {
    icon: Lock,
    title: "Privacy by default",
    description:
      "No account, no profile, and conversations are not stored by the service.",
  },
  {
    icon: ShieldAlert,
    title: "Moderation & abuse prevention",
    description:
      "Rate limits and abuse heuristics run on the signaling server, not on your conversations.",
  },
];

export function SafetySection() {
  return (
    <section
      id="safety"
      aria-labelledby="safety-title"
      className="scroll-mt-24 border-t border-border/60"
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <Reveal>
          <div className="flex flex-col gap-6 rounded-3xl border border-primary/20 bg-primary/[0.05] p-6 sm:p-10 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              id="safety-title"
              eyebrow="Safety & privacy"
              title="Your experience. Your control."
              description="Connect with confidence. OMGTV gives you tools to manage your conversations and protect your experience - though no platform can guarantee safety with strangers."
            />
            <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl border border-primary/20 bg-background/60 text-primary">
              <ShieldCheck className="size-7" aria-hidden="true" />
            </span>
          </div>
        </Reveal>

        <div className="mt-3 grid gap-3 lg:grid-cols-3">
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-2">
            {controls.map((control, index) => (
              <Reveal key={control.title} delay={(index % 2) * 50}>
                <div className="flex h-full gap-3.5 rounded-2xl border bg-card p-5">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground/80">
                    <control.icon className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold">{control.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {control.description}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={100}>
            <div className="flex h-full flex-col gap-3">
              <Link
                href="/guidelines"
                className="group flex flex-1 flex-col justify-between rounded-2xl border bg-card p-5 transition-colors hover:border-primary/30"
              >
                <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <BookOpen className="size-4" />
                </span>
                <span>
                  <span className="mt-4 block text-sm font-semibold">
                    Community guidelines
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                    What&apos;s expected, what gets reported, and how moderation
                    works.
                  </span>
                  <span className="mt-2 block text-xs font-medium text-primary group-hover:underline">
                    Read the guidelines →
                  </span>
                </span>
              </Link>

              <Link
                href="/privacy"
                className="group flex flex-1 flex-col justify-between rounded-2xl border bg-card p-5 transition-colors hover:border-primary/30"
              >
                <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Lock className="size-4" />
                </span>
                <span>
                  <span className="mt-4 block text-sm font-semibold">
                    Privacy policy
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                    What the service does and does not collect.
                  </span>
                  <span className="mt-2 block text-xs font-medium text-primary group-hover:underline">
                    Read the policy →
                  </span>
                </span>
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
