"use client";

import { useState } from "react";
import { Ban, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function BlockDialog({
  open,
  onOpenChange,
  onConfirm,
  peerAlias,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<boolean>;
  peerAlias?: string;
}) {
  const [submitting, setSubmitting] = useState(false);

  const confirm = async () => {
    setSubmitting(true);
    const ok = await onConfirm();
    setSubmitting(false);
    if (ok) onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => (!submitting ? onOpenChange(next) : undefined)}>
      <DialogContent>
        <DialogHeader>
          <div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
            <Ban className="size-5" />
          </div>
          <DialogTitle>
            Block {peerAlias ? peerAlias : "this person"}?
          </DialogTitle>
          <DialogDescription>
            The chat ends now and you won&apos;t be matched with this person
            for now. Blocking is separate from reporting — use report if the
            behaviour should be reviewed.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => void confirm()}
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Blocking…
              </>
            ) : (
              "Block person"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
