import Link from "next/link";
import {
  ArrowRight,
  Globe2,
  Languages,
  MapPin,
  Users,
} from "lucide-react";

import { Reveal } from "@/components/landing/reveal";
import { SectionHeading } from "@/components/landing/section-heading";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const interests = [
  "Gaming",
  "Music",
  "Technology",
  "Movies",
  "Travel",
  "Sports",
  "Art",
  "Photography",
];

const filters = [
  { icon: Languages, label: "Language", example: "English, Nepali, Hindi…" },
  { icon: MapPin, label: "Country", example: "Match where you're from" },
  { icon: Users, label: "Gender", example: "Self-reported, optional" },
  { icon: Globe2, label: "Local network", example: "Match on the same LAN" },
];

export function InterestsSection() {
  return (
    <section
      id="interests"
      aria-labelledby="interests-title"
      className="scroll-mt-24 border-t border-border/60"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-2">
        <Reveal>
          <SectionHeading
            id="interests-title"
            eyebrow="Discovery"
            title="Find people who share your interests."
            description="From music and gaming to technology and travel, good conversations usually start with something in common."
          />

          <div className="mt-7 rounded-2xl border bg-card/60 p-4">
            <p className="flex items-center gap-2 text-xs font-medium">
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-primary">
                Preview
              </span>
              Interest matching is on the roadmap
            </p>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              It&apos;s not live yet. Right now you can narrow matches by
              language, country, self-reported gender, or the same local
              network.
            </p>
            <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
              {filters.map((filter) => (
                <span
                  key={filter.label}
                  className="flex items-center gap-2 rounded-lg border bg-background/60 px-2.5 py-1.5 text-[11px]"
                >
                  <filter.icon className="size-3 text-primary" aria-hidden="true" />
                  <span className="font-medium">{filter.label}</span>
                  <span className="truncate text-muted-foreground">
                    {filter.example}
                  </span>
                </span>
              ))}
            </div>
            <Button asChild variant="outline" size="sm" className="mt-3 rounded-full">
              <Link href="/video">
                Set your filters
                <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div className="relative overflow-hidden rounded-3xl border bg-card p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-primary/10 blur-3xl"
            />
            <p className="relative text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Pick what you love
            </p>
            <div className="relative mt-5 flex flex-wrap justify-center gap-2">
              {interests.map((interest, index) => (
                <span
                  key={interest}
                  className={cn(
                    "cursor-default rounded-full border px-3.5 py-1.5 text-sm transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-foreground",
                    index % 3 === 0
                      ? "bg-primary/[0.07] text-foreground"
                      : "bg-secondary/40 text-muted-foreground",
                  )}
                >
                  {interest}
                </span>
              ))}
            </div>
            <p className="relative mt-6 text-center text-[11px] text-muted-foreground">
              Interest tags are a preview - they won&apos;t change your matches
              yet.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
