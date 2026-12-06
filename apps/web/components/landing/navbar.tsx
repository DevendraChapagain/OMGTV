"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, Sparkles, X } from "lucide-react";

import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const links = [
  { id: "top", label: "Home" },
  { id: "features", label: "Features" },
  { id: "games", label: "Games" },
  { id: "safety", label: "Safety" },
  { id: "about", label: "About" },
];

export function AnnouncementBar() {
  return (
    <div className="border-b border-border/50 bg-primary/[0.04]">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-center gap-2 px-4 py-2 text-center text-[11px] text-muted-foreground sm:px-6 sm:text-xs">
        <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
        <span>
          Meet new people, play games, and make unexpected connections.
        </span>
        <Link
          href="/video"
          className="hidden items-center gap-1 font-medium text-foreground underline-offset-4 hover:underline sm:inline-flex"
        >
          Start now
          <ArrowRight className="size-3" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("top");

  useEffect(() => {
    const onScroll = () => {
      const offset = 140;
      let current = "top";
      for (const link of links) {
        const element = document.getElementById(link.id);
        if (element && element.getBoundingClientRect().top <= offset) {
          current = link.id;
        }
      }
      setActive(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              aria-current={active === link.id ? "true" : undefined}
              className={cn(
                "rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                active === link.id
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
              )}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <Button asChild size="sm" className="hidden rounded-full px-4 sm:inline-flex">
            <Link href="/video">Start chatting</Link>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-9 md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border/60 md:hidden">
          <nav
            className="mx-auto grid w-full max-w-6xl gap-1 px-4 py-3 sm:px-6"
            aria-label="Mobile"
          >
            {links.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                {link.label}
              </a>
            ))}
            <Button asChild className="mt-2 rounded-full">
              <Link href="/video" onClick={() => setOpen(false)}>
                Start chatting
              </Link>
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
}
