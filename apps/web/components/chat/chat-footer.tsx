import Link from "next/link";

export function ChatFooter() {
  return (
    <footer className="border-t border-border/70">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <span>Chats with strangers are never guaranteed safe.</span>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/guidelines" className="transition-colors hover:text-foreground">
            Guidelines
          </Link>
          <Link href="/privacy" className="transition-colors hover:text-foreground">
            Privacy
          </Link>
          <Link href="/terms" className="transition-colors hover:text-foreground">
            Terms
          </Link>
        </div>
      </div>
    </footer>
  );
}
