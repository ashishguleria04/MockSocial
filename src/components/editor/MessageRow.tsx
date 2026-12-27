"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ArrowLeftRight, Copy, GripVertical, ImagePlus, ImageOff, Plus, Trash2, X } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn, readImage } from "@/lib/utils";
import { type Message, type MessageStatus, useChatStore } from "@/store/useChatStore";

const QUICK_REACTIONS = ["❤️", "😂", "👍", "😮", "😢", "🔥"];

interface MessageRowProps {
  message: Message;
  /** Selected rows show their full set of tools */
  selected: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onMoreEmoji: () => void;
}

/** One message in the editor, laid out on the side and in the shape it has in the chat. */
export function MessageRow({ message, selected, onSelect, onDelete, onDuplicate, onMoreEmoji }: MessageRowProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: message.id,
  });
  const updateMessage = useChatStore((s) => s.updateMessage);
  const file = useRef<HTMLInputElement>(null);
  const isMe = message.sender === "me";
  const reactions = message.reactions ?? [];
  const update = (updates: Partial<Message>) => updateMessage(message.id, updates);

  const react = (emoji: string) => {
    const existing = reactions.find((r) => r.emoji === emoji);
    update({
      reactions: existing
        ? reactions.map((r) => (r === existing ? { ...r, count: r.count + 1 } : r))
        : [...reactions, { emoji, count: 1 }],
    });
  };

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform && { ...transform, x: 0 }), transition }}
      onFocusCapture={onSelect}
      className={cn("relative", isDragging && "z-10 opacity-90")}
    >
      <div className={cn("group flex items-center gap-1", isMe ? "flex-row" : "flex-row-reverse")}>
        <div className={cn("flex min-w-0 flex-1", isMe && "justify-end")}>
          <div
            onClick={onSelect}
            className={cn(
              "min-w-0 max-w-full px-3.5 py-2 text-base leading-snug lg:text-sm",
              isMe ? "bubble-me bg-primary text-primary-foreground" : "bubble-them bg-secondary",
              selected && "w-full",
            )}
          >
            {message.image && (
              // eslint-disable-next-line @next/next/no-img-element -- a data URL
              <img src={message.image} alt="" className="mb-1.5 max-h-28 rounded-lg object-cover" />
            )}
            <textarea
              aria-label={`Message from ${isMe ? "me" : "them"}`}
              rows={1}
              value={message.text}
              placeholder={message.image ? "Add a caption" : "Empty message"}
              onChange={(e) => update({ text: e.target.value })}
              className="block w-full min-w-24 max-w-full resize-none bg-transparent outline-none field-sizing-content placeholder:text-current/60"
            />
          </div>
        </div>
        <button
          ref={setActivatorNodeRef}
          type="button"
          {...attributes}
          {...listeners}
          aria-label="Drag to reorder"
          className="grid h-9 w-6 shrink-0 cursor-grab touch-none place-items-center rounded-md text-muted-foreground/70 hover:text-foreground active:cursor-grabbing"
        >
          <GripVertical className="size-4" />
        </button>
      </div>

      {selected && (
        <div className={cn("mb-2 mt-1.5 grid gap-1.5 animate-overlay-in", isMe ? "mr-7" : "ml-7")}>
          <div className="flex flex-wrap items-center gap-1">
            <Input
              aria-label="Time"
              value={message.time}
              onChange={(e) => update({ time: e.target.value })}
              className="h-9 w-[5.500rem] px-2 text-center lg:h-8"
            />
            {isMe && (
              <Select
                label="Delivery status"
                value={message.status}
                onChange={(status) => update({ status: status as MessageStatus })}
                options={[["sent", "Sent"], ["delivered", "Delivered"], ["read", "Read"]]}
                className="w-[6.500rem]"
              />
            )}
            <div className="ml-auto flex">
              <Button variant="ghost" size="icon" aria-label="Switch sender" title="Switch sender" onClick={() => update({ sender: isMe ? "them" : "me" })}>
                <ArrowLeftRight />
              </Button>
              {message.image ? (
                <Button variant="ghost" size="icon" aria-label="Remove image" title="Remove image" onClick={() => update({ image: undefined })}>
                  <ImageOff />
                </Button>
              ) : (
                <Button variant="ghost" size="icon" aria-label="Add image" title="Add image" onClick={() => file.current?.click()}>
                  <ImagePlus />
                </Button>
              )}
              <Button variant="ghost" size="icon" aria-label="Duplicate" title="Duplicate" onClick={onDuplicate}>
                <Copy />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Delete message"
                title="Delete"
                onClick={onDelete}
                className="hover:text-destructive"
              >
                <Trash2 />
              </Button>
            </div>
          </div>
          <ReplySelect message={message} onChange={(replyToId) => update({ replyToId })} />
          <div className="flex flex-wrap items-center gap-0.5">
            {[...new Set([...QUICK_REACTIONS, ...reactions.map((r) => r.emoji)])].map((emoji) => {
              const count = reactions.find((r) => r.emoji === emoji)?.count;
              return (
                <button
                  key={emoji}
                  type="button"
                  aria-label={count ? `${emoji}, ${count}. Add one more` : `React with ${emoji}`}
                  onClick={() => react(emoji)}
                  className={cn(
                    "flex h-9 min-w-9 items-center justify-center gap-1 rounded-full px-1.5 text-base transition-colors hover:bg-secondary lg:h-8 lg:min-w-8",
                    count && "bg-secondary px-2",
                  )}
                >
                  {emoji}
                  {count && <span className="text-xs font-semibold tabular-nums">{count}</span>}
                </button>
              );
            })}
            <Button variant="ghost" size="icon" aria-label="More emoji" title="More emoji" onClick={onMoreEmoji}>
              <Plus />
            </Button>
            {reactions.length > 0 && (
              <Button variant="ghost" size="icon" aria-label="Clear reactions" title="Clear reactions" onClick={() => update({ reactions: undefined })}>
                <X />
              </Button>
            )}
          </div>
          <input
            ref={file}
            type="file"
            accept="image/*"
            hidden
            onChange={async (e) => {
              const picked = e.target.files?.[0];
              e.target.value = "";
              if (picked) update({ image: await readImage(picked) });
            }}
          />
        </div>
      )}
    </li>
  );
}

/** A message while several are being picked. The whole row is the checkbox. */
export function PickRow({ message, picked, onChange }: { message: Message; picked: boolean; onChange: (picked: boolean) => void }) {
  const isMe = message.sender === "me";
  return (
    <li>
      <label
        className={cn(
          "flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-2 py-1 transition-colors hover:bg-secondary/60 has-focus-visible:outline-2 has-focus-visible:outline-foreground",
          picked && "bg-secondary/60",
        )}
      >
        <input type="checkbox" checked={picked} onChange={(e) => onChange(e.target.checked)} className="size-[1.125rem] shrink-0 accent-foreground outline-none" />
        <span
          className={cn(
            "min-w-0 truncate px-3 py-1.5 text-sm",
            isMe ? "bubble-me ml-auto bg-primary text-primary-foreground" : "bubble-them bg-card shadow-[inset_0_0_0_1px_var(--border)]",
          )}
        >
          <span className="sr-only">{isMe ? "Me: " : "Them: "}</span>
          {message.text || "Photo"}
        </span>
      </label>
    </li>
  );
}

function ReplySelect({ message, onChange }: { message: Message; onChange: (id: string | undefined) => void }) {
  const messages = useChatStore((s) => s.messages);
  const contactName = useChatStore((s) => s.contact.name);
  const earlier = messages.slice(0, messages.findIndex((m) => m.id === message.id));
  if (earlier.length === 0) return null;

  return (
    <Select
      label="Reply to"
      value={message.replyToId ?? ""}
      onChange={(id) => onChange(id || undefined)}
      options={[
        ["", "Not a reply"],
        ...earlier.map((m): [string, string] => [
          m.id,
          `Reply to ${m.sender === "me" ? "me" : contactName || "them"}: ${m.text.slice(0, 40) || "Photo"}`,
        ]),
      ]}
      className="w-full"
    />
  );
}

function Select({
  label,
  value,
  onChange,
  options,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: [value: string, label: string][];
  className?: string;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(
        "h-9 truncate rounded-[0.625rem] border border-transparent bg-muted px-2 text-base transition-colors hover:border-input lg:h-8 lg:text-sm [&>option]:bg-card",
        className,
      )}
    >
      {options.map(([id, text]) => (
        <option key={id} value={id}>{text}</option>
      ))}
    </select>
  );
}
