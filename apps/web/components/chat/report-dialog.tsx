"use client";

import { useState } from "react";
import { Loader2, ShieldAlert } from "lucide-react";
import type { ReportReason } from "@omgtv/shared/types";
import { LIMITS, REPORT_REASONS } from "@omgtv/shared/types";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const REASON_LABELS: Record<ReportReason, string> = {
  nudity_or_sexual_content: "Nudity or sexual content",
  harassment_or_hate: "Harassment, threats, or hate",
  violence_or_threats: "Violence or self-harm",
  spam_or_scam: "Spam or a scam",
  underage: "They appear to be underage",
  other: "Something else",
};

export function ReportDialog({
  open,
  onOpenChange,
  onSubmit,
  peerAlias,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (reason: ReportReason, details?: string) => Promise<boolean>;
  peerAlias?: string;
}) {
  const [reason, setReason] = useState<ReportReason | undefined>(undefined);
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleOpenChange = (next: boolean) => {
    if (!next && submitting) return;
    if (!next) {
      setReason(undefined);
      setDetails("");
    }
    onOpenChange(next);
  };

  const submit = async () => {
    if (!reason || submitting) return;
    setSubmitting(true);
    const ok = await onSubmit(reason, details.trim() || undefined);
    setSubmitting(false);

    if (ok) {
      setReason(undefined);
      setDetails("");
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
            <ShieldAlert className="size-5" />
          </div>
          <DialogTitle>
            Report {peerAlias ? peerAlias : "this person"}?
          </DialogTitle>
          <DialogDescription>
            The chat ends immediately and this person is blocked from matching
            with you for now. Reports are reviewed by moderators. Deliberately
            false reports can pause your own matching.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <Label>What happened?</Label>
          <div className="grid gap-1.5">
            {REPORT_REASONS.map((value) => (
              <label
                key={value}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition-colors",
                  reason === value
                    ? "border-primary/50 bg-primary/[0.05]"
                    : "hover:bg-secondary/60",
                )}
              >
                <input
                  type="radio"
                  name="report-reason"
                  value={value}
                  checked={reason === value}
                  onChange={() => setReason(value)}
                  className="size-4 accent-primary"
                />
                <span>{REASON_LABELS[value]}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="report-details">Anything else? (optional)</Label>
            <span className="text-xs text-muted-foreground">
              {details.length}/{LIMITS.maxReportDetailsLength}
            </span>
          </div>
          <Textarea
            id="report-details"
            value={details}
            onChange={(event) => setDetails(event.target.value)}
            maxLength={LIMITS.maxReportDetailsLength}
            placeholder="Add context that could help a moderator. Do not include personal information."
            className="min-h-24"
          />
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => void submit()}
            disabled={!reason || submitting}
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Submitting…
              </>
            ) : (
              "Submit report"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
