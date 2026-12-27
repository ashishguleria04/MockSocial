"use client";

import { Trash2 } from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import { AppIcon } from "@/components/shared/brand";
import { Button } from "@/components/ui/button";
import { getPlatform } from "@/lib/platforms";
import { CHAT_TEMPLATES, type ChatTemplate } from "@/lib/templates";
import { type Platform, useChatStore } from "@/store/useChatStore";
import { Section } from "./Section";
import { useUndoable } from "./use-undo";

export function LibraryPanel({ onSave }: { onSave: () => void }) {
  const { savedMockups, loadMockup, deleteMockup, importState } = useChatStore(
    useShallow((s) => ({
      savedMockups: s.savedMockups,
      loadMockup: s.loadMockup,
      deleteMockup: s.deleteMockup,
      importState: s.importState,
    })),
  );
  const undoable = useUndoable();

  const openTemplate = (template: ChatTemplate) =>
    undoable(`Opened “${template.title}”`, () =>
      importState({
        mockupType: "chat",
        platform: template.platform,
        contact: { ...useChatStore.getState().contact, ...template.contact },
        messages: template.messages.map((m) => ({ ...m, id: crypto.randomUUID() })),
      }),
    );

  return (
    <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain">
      <Section title="Saved" action={<Button variant="secondary" size="sm" onClick={onSave}>Save current</Button>}>
        {savedMockups.length === 0 ? (
          <p className="text-sm leading-relaxed text-muted-foreground">
            Nothing saved yet. Saved mockups stay in this browser, on this device.
          </p>
        ) : (
          <ul className="-mx-2 grid">
            {savedMockups.map((mockup) => (
              <li key={mockup.id} className="flex items-center">
                <LibraryItem
                  platform={mockup.platform}
                  title={mockup.name}
                  detail={`${mockup.mockupType === "chat" ? "Chat" : "Post"}, ${new Date(mockup.createdAt).toLocaleDateString([], { month: "short", day: "numeric" })}`}
                  onClick={() => undoable(`Opened “${mockup.name}”`, () => loadMockup(mockup.id))}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete ${mockup.name}`}
                  title="Delete"
                  className="hover:text-destructive"
                  onClick={() => undoable(`Deleted “${mockup.name}”`, () => deleteMockup(mockup.id))}
                >
                  <Trash2 />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Section>
      <Section title="Templates">
        <ul className="-mx-2 grid">
          {CHAT_TEMPLATES.map((template) => (
            <li key={template.id} className="flex">
              <LibraryItem platform={template.platform} title={template.title} detail={template.description} onClick={() => openTemplate(template)} />
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}

function LibraryItem({ platform, title, detail, onClick }: { platform: Platform; title: string; detail: string; onClick: () => void }) {
  const app = getPlatform(platform);
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-secondary/70"
    >
      {app && <AppIcon platform={app} className="size-9" />}
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold">{title}</span>
        <span className="block truncate text-[0.8125rem] text-muted-foreground">{detail}</span>
      </span>
    </button>
  );
}
