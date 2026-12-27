"use client";

import { LoaderCircle, Sparkles } from "lucide-react";
import { useState } from "react";
import { Field } from "@/components/editor/Section";
import { useUndoable } from "@/components/editor/use-undo";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/controls";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/input";
import { useChatStore } from "@/store/useChatStore";

const EXAMPLE_PROMPTS = [
  "Two friends planning a surprise birthday party",
  "A couple deciding where to eat tonight",
  "Someone asking their roommate for the Wi-Fi password",
];

interface AIChatDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AIChatDialog({ open, onOpenChange }: AIChatDialogProps) {
  const [prompt, setPrompt] = useState("");
  const [messageCount, setMessageCount] = useState(6);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const undoable = useUndoable();

  const generate = async () => {
    setBusy(true);
    setError(null);
    try {
      const { platform, importState } = useChatStore.getState();
      const response = await fetch("/api/generate-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt.trim(), platform, messageCount }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      undoable("Conversation written", () =>
        importState({
          messages: data.messages,
          contact: { ...useChatStore.getState().contact, ...data.contact },
        }),
      );
      onOpenChange(false);
      setPrompt("");
    } catch (e) {
      setError((e instanceof Error && e.message) || "The conversation could not be written. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <DialogContent title="Write with AI" description="Say who is talking and what about. The result replaces the current chat, and you can undo it." className="sm:max-w-lg">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            generate();
          }}
          className="grid gap-5"
        >
          <div className="grid gap-2">
            <Textarea
              autoFocus
              aria-label="What is the chat about?"
              placeholder="A landlord texts about a very small fire"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="min-h-24"
            />
            <div className="flex flex-wrap gap-1.5">
              {EXAMPLE_PROMPTS.map((example) => (
                <Button key={example} variant="secondary" size="sm" onClick={() => setPrompt(example)} className="h-auto min-h-9 whitespace-normal py-1.5 text-left font-medium">
                  {example}
                </Button>
              ))}
            </div>
          </div>
          <Field label={`${messageCount} messages`} htmlFor="ai-count">
            <Slider id="ai-count" min={3} max={15} value={messageCount} onChange={setMessageCount} />
          </Field>
          {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
          <Button type="submit" disabled={busy || !prompt.trim()}>
            {busy ? <LoaderCircle className="animate-spin" /> : <Sparkles />}
            {busy ? "Writing…" : "Write the chat"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
