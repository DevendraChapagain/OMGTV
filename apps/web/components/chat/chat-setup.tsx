"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Camera,
  ChevronDown,
  Loader2,
  MessageCircle,
  ShieldCheck,
  SlidersHorizontal,
  Video,
  type LucideIcon,
} from "lucide-react";
import type { MatchFilters } from "@omgtv/shared/types";

import { MatchFiltersFields } from "@/components/chat/match-filters-fields";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ChatSetup({
  mode,
  filters,
  onFiltersChange,
  onStart,
  busy,
  busyLabel,
  error,
  connected,
  mediaActive = false,
  onReleaseMedia,
}: {
  mode: "video" | "text";
  filters: MatchFilters | undefined;
  onFiltersChange: (filters: MatchFilters | undefined) => void;
  onStart: () => void | Promise<void>;
  busy: boolean;
  busyLabel?: string;
  error?: string | null;
  connected: boolean;
  mediaActive?: boolean;
  onReleaseMedia?: () => void;
}) {
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [mediaAccepted, setMediaAccepted] = useState(mode === "text");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const canStart =
    termsAccepted && (mode === "text" || mediaAccepted) && connected && !busy;

  const isVideo = mode === "video";
  const filterCount = filters ? Object.keys(filters).length : 0;

  return (
    <div className="mx-auto w-full max-w-2xl">
      <section className="overflow-hidden rounded-3xl border bg-card shadow-xs">
        <div className="p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground">
              {isVideo ? (
                <Video className="size-3.5" />
              ) : (
                <MessageCircle className="size-3.5" />
              )}
              {isVideo ? "Random video chat" : "Random text chat"}
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-success">
              <span className="size-1.5 rounded-full bg-success" />
              Free
            </span>
          </div>

          <h1 className="mt-5 text-balance text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
            {isVideo ? "Start a video chat." : "Start a text chat."}
          </h1>
          <p className="mt-3 text-pretty leading-relaxed text-muted-foreground">
            {isVideo
              ? "Turn on your camera and meet someone new. You can type during the call too."
              : "Meet someone new and chat. Messages are live and never stored."}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-1 rounded-2xl border bg-secondary/50 p-1">
            <ModeTab href="/video" label="Video" icon={Video} active={isVideo} />
            <ModeTab
              href="/text"
              label="Text"
              icon={MessageCircle}
              active={!isVideo}
            />
          </div>

          <div className="mt-4">
            <button
              type="button"
              onClick={() => setFiltersOpen((open) => !open)}
              className="flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-colors hover:bg-secondary/50"
              aria-expanded={filtersOpen}
            >
              <span className="flex items-center gap-2.5 text-sm font-medium">
                <SlidersHorizontal className="size-4 text-muted-foreground" />
                Match preferences
                {filterCount > 0 && (
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                    {filterCount} set
                  </span>
                )}
              </span>
              <span className="flex items-center gap-2 text-xs text-muted-foreground">
                {filtersOpen ? "Hide" : "Optional"}
                <ChevronDown
                  className={cn(
                    "size-4 transition-transform",
                    filtersOpen && "rotate-180",
                  )}
                />
              </span>
            </button>
            {filtersOpen && (
              <div className="mt-4">
                <MatchFiltersFields
                  filters={filters}
                  onChange={onFiltersChange}
                  disabled={busy}
                />
              </div>
            )}
          </div>

          <div className="mt-6 space-y-2.5">
            <ConsentCheckbox
              checked={termsAccepted}
              onChange={setTermsAccepted}
              disabled={busy}
            >
              I agree to the <ConsentLink href="/terms">Terms</ConsentLink> and{" "}
              <ConsentLink href="/guidelines">Community Guidelines</ConsentLink>.
            </ConsentCheckbox>

            {isVideo && (
              <ConsentCheckbox
                checked={mediaAccepted}
                onChange={setMediaAccepted}
                disabled={busy}
              >
                I consent to using my camera and microphone. The other person
                may be able to record their screen.
              </ConsentCheckbox>
            )}
          </div>

          {error && (
            <div className="mt-5 rounded-2xl border border-destructive/30 bg-destructive/5 p-3.5 text-sm leading-relaxed text-destructive">
              {error}
            </div>
          )}

          {mediaActive && (
            <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border bg-secondary/60 p-3">
              <div>
                <p className="text-xs font-medium">Camera and mic are on</p>
                <p className="text-xs text-muted-foreground">
                  You&apos;re not in a chat right now.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={onReleaseMedia}
              >
                Turn off
              </Button>
            </div>
          )}

          {!connected && (
            <p className="mt-4 text-xs text-muted-foreground">
              Waiting for the chat server to reconnect…
            </p>
          )}

          <Button
            type="button"
            size="lg"
            className="mt-6 h-12 w-full rounded-full text-base"
            onClick={() => void onStart()}
            disabled={!canStart}
          >
            {busy ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                {busyLabel ?? "Getting ready…"}
              </>
            ) : isVideo ? (
              <>
                <Camera className="size-4" />
                Turn on camera & start
              </>
            ) : (
              <>
                <MessageCircle className="size-4" />
                Start text chat
              </>
            )}
          </Button>
        </div>

        <div className="flex items-start gap-2 border-t bg-secondary/30 px-6 py-4 text-xs leading-relaxed text-muted-foreground sm:px-8">
          <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-primary" />
          <span>
            Strangers are still strangers. Never share personal information.{" "}
            <Link
              href="/guidelines"
              className="font-medium text-foreground underline underline-offset-2"
            >
              Guidelines
            </Link>
          </span>
        </div>
      </section>
    </div>
  );
}

function ModeTab({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
}) {
  const className = cn(
    "flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
    active
      ? "bg-card text-foreground shadow-xs"
      : "text-muted-foreground hover:text-foreground",
  );

  if (active) {
    return (
      <span aria-current="page" className={className}>
        <Icon className="size-4" />
        {label}
      </span>
    );
  }

  return (
    <Link href={href} className={className}>
      <Icon className="size-4" />
      {label}
    </Link>
  );
}

function ConsentCheckbox({
  checked,
  onChange,
  disabled,
  children,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 text-sm leading-relaxed transition-colors",
        checked
          ? "border-primary/40 bg-primary/[0.04]"
          : "hover:bg-secondary/50",
        disabled && "cursor-not-allowed opacity-60",
      )}
    >
      <input
        type="checkbox"
        className="mt-0.5 size-4 shrink-0 accent-primary"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        disabled={disabled}
      />
      <span className="text-muted-foreground">{children}</span>
    </label>
  );
}

function ConsentLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      onClick={(event) => event.stopPropagation()}
      className="font-medium text-foreground underline underline-offset-2"
    >
      {children}
    </Link>
  );
}
