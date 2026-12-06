import Link from "next/link";

import { Logo } from "@/components/logo";

const columns = [
  {
    title: "Chat",
    links: [
      { href: "/video", label: "Video chat" },
      { href: "/text", label: "Text chat" },
    ],
  },
  {
    title: "Safety",
    links: [
      { href: "/guidelines", label: "Community guidelines" },
      { href: "/privacy", label: "Privacy policy" },
      { href: "/terms", label: "Terms of service" },
    ],
  },
];

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border/70">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Random video and text chat with real people. No account, no
              profile, no conversation history stored.
            </p>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              Strangers are still strangers — no platform can guarantee your
              safety. You chat at your own risk.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 text-sm">
            {columns.map((column) => (
              <div key={column.title}>
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
                  {column.title}
                </p>
                <ul className="mt-3 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border/70 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>© {year} OMGTV</span>
          <span>
            Anonymous to other users — not untraceable. Use your judgment.
          </span>
        </div>
      </div>
    </footer>
  );
}
