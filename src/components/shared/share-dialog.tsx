"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { encodeState } from "@/lib/url-state";
import { useChatStore } from "@/store/useChatStore";

/** Many apps cut off links longer than this */
const LONG_LINK = 4000;

interface ShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ShareDialog({ open, onOpenChange }: ShareDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Share this mockup"
        description="Anyone with the link gets their own editable copy. The whole mockup is stored in the link itself, nothing is uploaded."
      >
        <ShareLink />
      </DialogContent>
    </Dialog>
  );
}

// Mounted with the dialog, so the link is made fresh each time it opens
function ShareLink() {
  const [link] = useState(() => `${window.location.origin}/editor?s=${encodeState(useChatStore.getState())}`);
  const [copied, setCopied] = useState(false);

  return (
    <div className="grid gap-3">
      <div className="flex gap-2">
        <Input id="share-link" aria-label="Link" readOnly value={link} onFocus={(e) => e.target.select()} className="lg:h-10" />
        <Button
          onClick={async () => {
            await navigator.clipboard.writeText(link);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
          className="w-28"
        >
          {copied ? <Check /> : <Copy />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      {link.length > LONG_LINK && (
        <p role="status" className="text-sm leading-relaxed text-muted-foreground">
          This link is {Math.round(link.length / 1000)}k characters long because it carries your images, and some apps will
          cut it off. Use image links instead of uploads to keep it short.
        </p>
      )}
    </div>
  );
}
