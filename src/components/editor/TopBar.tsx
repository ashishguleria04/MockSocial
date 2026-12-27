"use client";

import { Bookmark, Clapperboard, Dices, Ellipsis, Eraser, ImageDown, LoaderCircle, Redo2, Share2, Sparkles, Undo2 } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Logo, LogoMark } from "@/components/shared/brand";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { UserAuthButton } from "@/components/shared/user-auth-button";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/controls";
import { useHistory } from "@/store/history";
import { useChatStore } from "@/store/useChatStore";
import type { EditorDialog } from "./Editor";
import { useExport } from "./use-export";
import { useUndoable } from "./use-undo";

interface Tool {
  label: string;
  icon: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}

export function TopBar({ onOpen }: { onOpen: (dialog: EditorDialog) => void }) {
  const mockupType = useChatStore((s) => s.mockupType);
  const setMockupType = useChatStore((s) => s.setMockupType);
  const generateRandomContent = useChatStore((s) => s.generateRandomContent);
  const resetState = useChatStore((s) => s.resetState);
  const undoable = useUndoable();
  const { busy, progress, run } = useExport();
  const { undo, redo, past, future } = useHistory();

  const steps: Tool[] = [
    { label: "Undo", icon: <Undo2 />, onClick: undo, disabled: past.length === 0 },
    { label: "Redo", icon: <Redo2 />, onClick: redo, disabled: future.length === 0 },
  ];

  const fill: Tool[] = [
    { label: "Autofill", icon: <Dices />, onClick: () => undoable("Filled with sample content", generateRandomContent) },
    ...(mockupType === "chat" ? [{ label: "Write with AI", icon: <Sparkles />, onClick: () => onOpen("ai") }] : []),
    { label: "Start over", icon: <Eraser />, onClick: () => undoable("Everything cleared", resetState) },
  ];
  const keep: Tool[] = [
    { label: "Save", icon: <Bookmark />, onClick: () => onOpen("save") },
    { label: "Share link", icon: <Share2 />, onClick: () => onOpen("share") },
  ];

  return (
    <header className="z-20 flex h-14 shrink-0 items-center gap-2 border-b bg-card px-3 lg:gap-3 lg:px-4">
      <Link href="/" aria-label="MockSocial home" className="shrink-0 rounded-lg">
        <Logo className="hidden xl:inline-flex [&_svg]:size-7" />
        <LogoMark className="size-7 xl:hidden" />
      </Link>
      <Segmented
        label="Mockup type"
        value={mockupType}
        onChange={setMockupType}
        options={[{ value: "chat", label: "Chat" }, { value: "post", label: "Post" }]}
        className="h-9 w-[8.500rem] sm:w-40"
      />

      <div className="ml-1 hidden md:flex">
        {steps.map((tool) => (
          <Button key={tool.label} variant="ghost" size="icon" aria-label={tool.label} title={tool.label} onClick={tool.onClick} disabled={tool.disabled}>
            {tool.icon}
          </Button>
        ))}
        {fill.map((tool) => (
          <Button key={tool.label} variant="ghost" size="sm" title={tool.label} onClick={tool.onClick} className="px-2.5 lg:px-3">
            {tool.icon}<span className="max-lg:sr-only">{tool.label}</span>
          </Button>
        ))}
      </div>

      <div className="ml-auto flex items-center gap-1">
        <div className="hidden items-center gap-1 md:flex">
          {keep.map((tool) => (
            <Button key={tool.label} variant="ghost" size="icon" aria-label={tool.label} title={tool.label} onClick={tool.onClick}>
              {tool.icon}
            </Button>
          ))}
          <ThemeToggle />
          <UserAuthButton />
        </div>
        <Button variant="secondary" size="sm" disabled={busy !== null} onClick={() => run("gif")} title="Plays the chat message by message" className="ml-1 max-md:hidden">
          {busy === "gif" ? <LoaderCircle className="animate-spin" /> : <Clapperboard />}
          {busy === "gif" ? `${Math.round(progress * 100)}%` : "GIF"}
        </Button>
        <Button size="sm" disabled={busy !== null} onClick={() => run("png")}>
          {busy ? <LoaderCircle className="animate-spin" /> : <ImageDown />}
          {busy === "gif" ? <span className="md:hidden">{Math.round(progress * 100)}%</span> : null}
          <span className={busy === "gif" ? "max-md:hidden" : undefined}>Save PNG</span>
        </Button>

        <Button variant="ghost" size="icon" aria-label="More actions" popoverTarget="editor-menu" className="md:hidden">
          <Ellipsis />
        </Button>
        <div
          id="editor-menu"
          popover="auto"
          onClick={(e) => e.currentTarget.hidePopover()}
          className="inset-[3.250rem_0.75rem_auto_auto] m-0 w-60 rounded-2xl bg-card p-1.5 text-foreground shadow-pop animate-dialog-in"
        >
          {[...steps, ...fill, ...keep, { label: "Save GIF", icon: <Clapperboard />, onClick: () => run("gif") }].map((tool: Tool) => (
            <button
              key={tool.label}
              type="button"
              onClick={tool.onClick}
              disabled={tool.disabled}
              className="flex h-11 w-full items-center gap-3 rounded-[0.625rem] px-3 text-left text-[0.9375rem] font-medium hover:bg-secondary disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-[1.125rem] [&_svg]:text-muted-foreground"
            >
              {tool.icon}{tool.label}
            </button>
          ))}
          <div className="mt-1.5 flex items-center justify-between border-t px-1.5 pt-1.5">
            <ThemeToggle />
            <UserAuthButton />
          </div>
        </div>
      </div>
    </header>
  );
}
