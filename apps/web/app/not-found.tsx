import Link from "next/link";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
          404
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.035em]">
          This page doesn&apos;t exist
        </h1>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
          The link may be broken, or the page may have moved. You can head back
          and start a new conversation.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
          <Button asChild className="rounded-full">
            <Link href="/">Back home</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/text">Start text chat</Link>
          </Button>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
