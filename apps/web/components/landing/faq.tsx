"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { Reveal } from "@/components/landing/reveal";
import { SectionHeading } from "@/components/landing/section-heading";
import { cn } from "@/lib/utils";

const faqs = [
  {
    question: "What is OMGTV?",
    answer:
      "OMGTV is a free random chat platform. It pairs you one-to-one with another person for a video or text conversation, and you can play multiplayer games together while you chat.",
  },
  {
    question: "Is OMGTV free to use?",
    answer:
      "Yes. There is no account, no subscription, and no paid tier. The service is provided free of charge.",
  },
  {
    question: "Do I need to create an account?",
    answer:
      "No. There is no sign-up, profile, or login. Your browser is assigned a random pseudonymous token so the server can handle matching and abuse protection - nothing personal is required.",
  },
  {
    question: "How does random video matching work?",
    answer:
      "Choose video or text mode, optionally set filters, and join the queue. You are matched with the longest-waiting compatible person. If it isn't a fit, press Next to skip and find someone else.",
  },
  {
    question: "Can I chat without turning on my camera?",
    answer:
      "Yes. Text chat mode needs no camera at all, and in video mode your camera only turns on when you allow it.",
  },
  {
    question: "Can I play games with strangers?",
    answer:
      "Yes. Once you're matched, either person can invite the other to a game. If they accept, the game opens inside the conversation.",
  },
  {
    question: "What games are available?",
    answer:
      "Tic-Tac-Toe, Rock Paper Scissors, Draw & Guess, and Would You Rather. Chess is planned but not playable yet.",
  },
  {
    question: "Can I choose people based on interests?",
    answer:
      "Interest-based matching is not live yet. Right now you can filter by language, country, self-reported gender, or match only on the same local network.",
  },
  {
    question: "How do I report or block someone?",
    answer:
      "Every conversation has report and block controls. Reporting ends the chat immediately and creates a pseudonymous moderation record. Blocking stops you from re-matching with that person for a while.",
  },
  {
    question: "Is my video recorded or stored?",
    answer:
      "The service does not record or store your video, audio, or messages. WebRTC media is encrypted in transit. That said, the other person could still record their screen - never share passwords or personal details with strangers.",
  },
  {
    question: "Which devices are supported?",
    answer:
      "Any modern browser on desktop or mobile - Chrome, Edge, Firefox, Safari, and Brave. Camera and microphone access requires HTTPS or localhost.",
  },
  {
    question: "What age restrictions apply?",
    answer:
      "OMGTV is open to everyone. Younger users should use it with the involvement of a parent or guardian, and everyone should follow the community guidelines.",
  },
];

export function FAQSection() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="border-t border-border/60"
    >
      <div className="mx-auto w-full max-w-3xl px-4 py-20 sm:px-6 sm:py-28">
        <Reveal>
          <SectionHeading
            id="faq-title"
            eyebrow="FAQ"
            title="Got questions? We've got answers."
            align="center"
          />
        </Reveal>

        <div className="mt-10 divide-y divide-border/60 rounded-3xl border bg-card">
          {faqs.map((faq, index) => {
            const isOpen = open === index;
            return (
              <div key={faq.question}>
                <h3>
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${index}`}
                    id={`faq-button-${index}`}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium transition-colors hover:bg-secondary/30 sm:px-6 sm:py-5 sm:text-[0.9375rem]"
                  >
                    {faq.question}
                    <ChevronDown
                      className={cn(
                        "size-4 shrink-0 text-muted-foreground transition-transform duration-300",
                        isOpen && "rotate-180",
                      )}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                <div
                  id={`faq-panel-${index}`}
                  role="region"
                  aria-labelledby={`faq-button-${index}`}
                  className={cn(
                    "grid transition-[grid-template-rows] duration-300 ease-out",
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                  )}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 pb-4 text-sm leading-relaxed text-muted-foreground sm:px-6 sm:pb-5">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
