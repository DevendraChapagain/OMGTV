import { Reveal } from "@/components/landing/reveal";
import { SectionHeading } from "@/components/landing/section-heading";

// Only verifiable product facts - no invented numbers.
const facts = [
  { value: "1:1", label: "Every conversation is one-to-one" },
  { value: "4", label: "Multiplayer games built into chat" },
  { value: "2", label: "Ways to chat: video or text" },
  { value: "0", label: "Accounts or sign-ups required" },
];

export function StatsSection() {
  return (
    <section
      aria-labelledby="stats-title"
      className="border-t border-border/60 bg-secondary/20"
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <Reveal>
          <SectionHeading
            id="stats-title"
            eyebrow="The platform"
            title="Connections without borders."
            description="No vanity metrics - just what the product actually is."
            align="center"
          />
        </Reveal>

        <Reveal delay={100}>
          <dl className="mt-12 grid overflow-hidden rounded-3xl border bg-card sm:grid-cols-2 lg:grid-cols-4">
            {facts.map((fact, index) => (
              <div
                key={fact.label}
                className={
                  "p-6 text-center sm:p-8 " +
                  (index > 0 ? "border-t sm:border-t-0 sm:border-l" : "") +
                  (index === 2 ? " sm:border-l-0 lg:border-l" : "") +
                  (index > 1 ? " sm:border-t lg:border-t-0" : "")
                }
              >
                <dt className="sr-only">{fact.label}</dt>
                <dd>
                  <span className="block text-4xl font-semibold tracking-tight text-primary sm:text-5xl">
                    {fact.value}
                  </span>
                  <span className="mt-2 block text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {fact.label}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <Reveal delay={150}>
          <p className="mt-6 text-center text-xs text-muted-foreground">
            Available in any modern browser - desktop or mobile. Camera and mic
            need a secure (HTTPS or localhost) connection.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
