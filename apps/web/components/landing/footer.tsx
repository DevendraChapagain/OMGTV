import Link from "next/link";

import { Logo } from "@/components/logo";

const columns = [
  {
    title: "Platform",
    links: [
      { href: "#top", label: "Home" },
      { href: "#features", label: "Features" },
      { href: "#games", label: "Games" },
      { href: "#safety", label: "Safety" },
      { href: "#about", label: "About" },
    ],
  },
  {
    title: "Explore",
    links: [
      { href: "/video", label: "Video chat" },
      { href: "/text", label: "Text chat" },
      { href: "#interests", label: "Interests" },
    ],
  },
  {
    title: "Support",
    links: [
      { href: "/guidelines", label: "Community guidelines" },
      { href: "/privacy", label: "Privacy policy" },
    ],
  },
  {
    title: "Legal",
    links: [{ href: "/terms", label: "Terms of service" }],
  },
];

export function LandingFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border/60 bg-background">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Random video and text chat with real people - and games to play
              together. No account, no profile, no conversation history stored.
            </p>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              Strangers are still strangers - no platform can guarantee your
              safety. You chat at your own risk.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-4 md:gap-10">
            {columns.map((column) => (
              <div key={column.title}>
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
                  {column.title}
                </p>
                <ul className="mt-3 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={`${column.title}-${link.href}`}>
                      {link.href.startsWith("#") ? (
                        <a
                          href={link.href}
                          className="text-muted-foreground transition-colors hover:text-foreground"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          href={link.href}
                          className="text-muted-foreground transition-colors hover:text-foreground"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border/60 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>© {year} OMGTV. All rights reserved.</span>
          <span>Anonymous to other users - not untraceable. Use your judgment.</span>
        </div>
      </div>
    </footer>
  );
}
