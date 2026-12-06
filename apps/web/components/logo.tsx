import Link from "next/link";
import { MessagesSquare } from "lucide-react";

import { cn } from "@/lib/utils";

export function Logo({
  className,
  showWordmark = true,
}: {
  className?: string;
  showWordmark?: boolean;
}) {
  return (
    <Link
      href="/"
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/35",
        className,
      )}
      aria-label="OMGTV home"
    >
      <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-transform group-hover:-rotate-3">
        <MessagesSquare className="size-5" strokeWidth={2.2} />
      </span>
      {showWordmark && (
        <span className="text-[1.05rem] font-semibold tracking-[-0.03em]">
          OMGTV
        </span>
      )}
    </Link>
  );
}
