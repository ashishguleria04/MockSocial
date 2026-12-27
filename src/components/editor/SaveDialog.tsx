"use client";

import { useToast } from "@/components/shared/toast";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { getPlatform } from "@/lib/platforms";
import { useChatStore } from "@/store/useChatStore";
import { Field } from "./Section";

interface SaveDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SaveDialog({ open, onOpenChange }: SaveDialogProps) {
  const { showToast } = useToast();
  const { platform, contact, saveMockup, setEditorTab, setMobileSheetOpen } = useChatStore();
  const app = getPlatform(platform)?.name;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Save this mockup" description="It stays in this browser. You can open it again from the Library.">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            try {
              saveMockup(String(new FormData(e.currentTarget).get("name")));
            } catch {
              showToast("This browser's storage is full. Delete a saved mockup or use smaller images.", "error");
              return;
            }
            onOpenChange(false);
            showToast("Mockup saved", "success", {
              label: "Open Library",
              onClick: () => {
                setEditorTab("library");
                setMobileSheetOpen(true);
              },
            });
          }}
          className="grid gap-5"
        >
          <Field label="Name" htmlFor="mockup-name">
            <Input id="mockup-name" name="name" autoComplete="off" defaultValue={contact.name ? `${contact.name} on ${app}` : ""} onFocus={(e) => e.target.select()} />
          </Field>
          <Button type="submit">Save mockup</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
