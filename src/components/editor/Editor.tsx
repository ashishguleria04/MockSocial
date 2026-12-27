"use client";

import { Library, MessageSquareText, Palette } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useShallow } from "zustand/react/shallow";
import { AIChatDialog } from "@/components/shared/ai-chat-dialog";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { ShareDialog } from "@/components/shared/share-dialog";
import { Segmented } from "@/components/ui/controls";
import { clock, cn } from "@/lib/utils";
import { recordHistory, useHistory } from "@/store/history";
import type { EditorTab } from "@/store/slices/createAppSlice";
import { useChatStore } from "@/store/useChatStore";
import { AppDock } from "./AppDock";
import { ContentPanel } from "./ContentPanel";
import { DesignPanel } from "./DesignPanel";
import { LibraryPanel } from "./LibraryPanel";
import { SaveDialog } from "./SaveDialog";
import { Stage } from "./Stage";
import { TopBar } from "./TopBar";
import { useMediaQuery } from "./use-media-query";
import { useUndoable } from "./use-undo";

export type EditorDialog = "save" | "share" | "ai";

const TABS: { value: EditorTab; label: string; Icon: typeof Palette }[] = [
  { value: "content", label: "Content", Icon: MessageSquareText },
  { value: "design", label: "Design", Icon: Palette },
  { value: "library", label: "Library", Icon: Library },
];

const never = () => () => {};

/** The work in progress lives in localStorage, so the server can only render the outline. */
export function Editor() {
  const onClient = useSyncExternalStore(never, () => true, () => false);
  return onClient ? <Workspace /> : <Skeleton />;
}

function Skeleton() {
  return (
    <div aria-hidden="true" className="flex h-dvh flex-col">
      <div className="h-14 border-b bg-card" />
      <div className="flex min-h-0 flex-1 max-lg:flex-col">
        <div className="h-[4.250rem] border-b bg-card lg:h-auto lg:w-[4.750rem] lg:border-b-0 lg:border-r" />
        <div className="hidden w-88 border-r bg-card lg:block" />
        <div className="grid flex-1 place-items-center p-8">
          <div className="aspect-[370/724] h-full max-h-[724px] rounded-[58px] bg-secondary" />
        </div>
        <div className="hidden w-76 border-l bg-card xl:block" />
      </div>
    </div>
  );
}

function Workspace() {
  const [dialog, setDialog] = useState<EditorDialog | null>(null);
  const { editorTab, setEditorTab, sheetOpen, setSheetOpen } = useChatStore(
    useShallow((s) => ({
      editorTab: s.editorTab,
      setEditorTab: s.setEditorTab,
      sheetOpen: s.isMobileSheetOpen,
      setSheetOpen: s.setMobileSheetOpen,
    })),
  );
  // Wide screens have room for the design panel in a column of its own
  const wide = useMediaQuery("(min-width: 1280px)");
  const tab = wide && editorTab === "design" ? "content" : editorTab;
  const tabs = TABS.filter((t) => !wide || t.value !== "design");

  useShortcuts(() => setDialog("save"));
  usePhoneSync();
  useEffect(recordHistory, []);

  return (
    <main className="relative flex h-dvh flex-col overflow-hidden">
      <h1 className="sr-only">Mockup editor</h1>
      <TopBar onOpen={setDialog} />
      <div className="flex min-h-0 flex-1 max-lg:flex-col">
        <AppDock />

        <aside
          aria-label="Edit"
          inert={!sheetOpen && !window.matchMedia("(min-width: 1024px)").matches}
          onKeyDown={(e) => e.key === "Escape" && setSheetOpen(false)}
          className={cn(
            "flex min-h-0 flex-col overflow-hidden bg-card transition-[height] duration-300 ease-out-soft",
            "max-lg:order-last max-lg:rounded-t-3xl max-lg:shadow-pop lg:w-88 lg:shrink-0 lg:border-r",
            sheetOpen ? "max-lg:h-[54%]" : "max-lg:h-0",
          )}
        >
          <button
            type="button"
            aria-label="Close panel"
            onClick={() => setSheetOpen(false)}
            className="grid h-6 shrink-0 place-items-center lg:hidden"
          >
            <span className="h-1 w-10 rounded-full bg-input" />
          </button>
          <div className="border-b px-5 py-3 max-lg:hidden">
            <Segmented label="Panel" value={tab} onChange={setEditorTab} options={tabs} />
          </div>
          {tab === "content" && <ContentPanel />}
          {tab === "design" && <DesignPanel />}
          {tab === "library" && <LibraryPanel onSave={() => setDialog("save")} />}
        </aside>

        <ErrorBoundary><Stage /></ErrorBoundary>

        {wide && (
          <aside aria-label="Design" className="flex w-76 shrink-0 flex-col border-l bg-card">
            <DesignPanel />
          </aside>
        )}
      </div>

      <nav aria-label="Panels" className="z-10 flex shrink-0 border-t bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
        {TABS.map(({ value, label, Icon }) => {
          const open = sheetOpen && editorTab === value;
          return (
            <button
              key={value}
              type="button"
              aria-expanded={open}
              onClick={() => {
                setEditorTab(value);
                setSheetOpen(!open);
              }}
              className={cn(
                "flex h-14 flex-1 flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors",
                open ? "text-primary-strong" : "text-muted-foreground",
              )}
            >
              <Icon className="size-5" />{label}
            </button>
          );
        })}
      </nav>

      <SaveDialog open={dialog === "save"} onOpenChange={(open) => setDialog(open ? "save" : null)} />
      <ShareDialog open={dialog === "share"} onOpenChange={(open) => setDialog(open ? "share" : null)} />
      <AIChatDialog open={dialog === "ai"} onOpenChange={(open) => setDialog(open ? "ai" : null)} />
    </main>
  );
}

/**
 * Ctrl/Cmd+Z undoes, Ctrl/Cmd+Shift+Z or +Y redoes, Ctrl/Cmd+S saves and Ctrl/Cmd+Backspace clears the chat.
 * The composer handles Ctrl/Cmd+Enter.
 */
function useShortcuts(onSave: () => void) {
  const undoable = useUndoable();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      const key = e.key.toLowerCase();
      if (key === "s") {
        e.preventDefault();
        onSave();
      } else if (key === "z" || key === "y") {
        // Text that is not in the mockup yet, like an unsent message, has the browser's own undo
        const draft = (e.target as Element).closest<HTMLInputElement>("[data-draft], [role=dialog] :is(input, textarea)");
        if (draft?.value) return;
        e.preventDefault();
        const { undo, redo } = useHistory.getState();
        if (key === "y" || e.shiftKey) redo();
        else undo();
      } else if (e.key === "Backspace" && !(e.target as Element).closest("input, textarea, [contenteditable]")) {
        e.preventDefault();
        undoable("Messages cleared", () => useChatStore.getState().setMessages([]));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });
}

/** Keeps the phone's clock and theme in step with the real ones, when asked to. */
function usePhoneSync() {
  const liveTime = useChatStore((s) => s.liveTime);
  const syncTheme = useChatStore((s) => s.syncTheme);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (!liveTime) return;
    const tick = () => {
      // iPhones leave AM and PM out of the status bar
      const time = clock().replace(/\s?[AP]M$/i, "");
      const { statusBar, updateStatusBar } = useChatStore.getState();
      if (statusBar.time !== time) updateStatusBar({ time });
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [liveTime]);

  useEffect(() => {
    if (syncTheme) useChatStore.getState().toggleDarkMode(resolvedTheme === "dark");
  }, [syncTheme, resolvedTheme]);
}
