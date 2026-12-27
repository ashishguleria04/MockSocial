"use client";

import { CHAT_TEMPLATES, type ChatTemplate } from "@/lib/templates";
import { useChatStore } from "@/store/useChatStore";
import { LibraryItem } from "./LibraryItem";
import { SavedSection } from "./SavedSection";
import { Section } from "./Section";
import { useUndoable } from "./use-undo";

export function LibraryPanel({ onSave }: { onSave: () => void }) {
  const importState = useChatStore((s) => s.importState);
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
      <SavedSection onSave={onSave} />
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
