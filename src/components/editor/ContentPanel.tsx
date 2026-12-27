"use client";

import { closestCenter, DndContext, type DragEndEvent, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import type { Theme } from "emoji-picker-react";
import { ArrowUp, Copy, ImagePlus, Trash2, X } from "lucide-react";
import { useTheme } from "next-themes";
import dynamic from "next/dynamic";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/controls";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { clock, readImage } from "@/lib/utils";
import { type Platform, type Sender, useChatStore } from "@/store/useChatStore";
import { ImagePicker } from "./ImagePicker";
import { MessageRow, PickRow } from "./MessageRow";
import { Field, Section } from "./Section";
import { useUndoable } from "./use-undo";

const EmojiPicker = dynamic(() => import("emoji-picker-react"), { ssr: false });

export function ContentPanel() {
  const mockupType = useChatStore((s) => s.mockupType);
  return mockupType === "chat" ? <ChatContent /> : <PostContent />;
}

function PersonFields({ showStatus }: { showStatus: boolean }) {
  const contact = useChatStore((s) => s.contact);
  const updateContact = useChatStore((s) => s.updateContact);

  return (
    <div className="grid gap-3">
      <div className="flex items-center gap-3">
        {contact.avatar ? (
          // eslint-disable-next-line @next/next/no-img-element -- a data URL or any host
          <img src={contact.avatar} alt="" className="size-14 shrink-0 rounded-full object-cover" />
        ) : (
          <span className="grid size-14 shrink-0 place-items-center rounded-full bg-secondary font-display text-xl font-bold">
            {[...contact.name.trim()][0]?.toUpperCase() ?? "?"}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <ImagePicker value={contact.avatar} onChange={(avatar) => updateContact({ avatar })} label="profile photo" />
        </div>
      </div>
      <Field label="Name" htmlFor="contact-name">
        <Input id="contact-name" autoComplete="off" value={contact.name} placeholder="Friend" onChange={(e) => updateContact({ name: e.target.value })} />
      </Field>
      {showStatus && (
        <Field label="Status" htmlFor="contact-status">
          <Input id="contact-status" autoComplete="off" value={contact.status} placeholder="Online" onChange={(e) => updateContact({ status: e.target.value })} />
        </Field>
      )}
    </div>
  );
}

function ChatContent() {
  const { platform, messages, setMessages, reorderMessages, deleteMessages, duplicateMessages, updateMessage } = useChatStore(
    useShallow((s) => ({
      platform: s.platform,
      messages: s.messages,
      setMessages: s.setMessages,
      reorderMessages: s.reorderMessages,
      deleteMessages: s.deleteMessages,
      duplicateMessages: s.duplicateMessages,
      updateMessage: s.updateMessage,
    })),
  );
  const undoable = useUndoable();
  const { resolvedTheme } = useTheme();
  const [selected, setSelected] = useState<string | null>(null);
  const [emojiFor, setEmojiFor] = useState<string | null>(null);
  const [picking, setPicking] = useState<{ platform: Platform; ids: string[] } | null>(null);
  // Picking several messages at once ends when the app changes or no messages are left
  if (picking && (picking.platform !== platform || messages.length === 0)) setPicking(null);
  const picked = picking && picking.ids.filter((id) => messages.some((m) => m.id === id));
  const pick = (ids: string[]) => setPicking({ platform, ids });
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    reorderMessages(
      messages.findIndex((m) => m.id === active.id),
      messages.findIndex((m) => m.id === over.id),
    );
  };

  const onPickingKeys = (e: KeyboardEvent) => {
    if (!picked) return;
    if (e.key === "Escape") setPicking(null);
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") pick(messages.map((m) => m.id));
    else return;
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div className="contents" onKeyDown={onPickingKeys}>
      <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <Section title="Contact">
          <PersonFields showStatus />
        </Section>
        <Section
          title="Messages"
          action={
            messages.length > 0 && (
              <div className="flex">
                <Button variant="ghost" size="sm" onClick={() => (picked ? setPicking(null) : pick([]))}>
                  {picked ? "Done" : "Select"}
                </Button>
                {!picked && (
                  <Button variant="ghost" size="sm" onClick={() => undoable("Messages cleared", () => setMessages([]))}>
                    Clear all
                  </Button>
                )}
              </div>
            )
          }
        >
          {messages.length === 0 && (
            <p className="text-sm leading-relaxed text-muted-foreground">
              No messages yet. Write the first one below, or start from a template in the Library.
            </p>
          )}
          {picked && (
            <ol className="grid gap-0.5">
              {messages.map((message) => (
                <PickRow
                  key={message.id}
                  message={message}
                  picked={picked.includes(message.id)}
                  onChange={(on) => pick(on ? [...picked, message.id] : picked.filter((id) => id !== message.id))}
                />
              ))}
            </ol>
          )}
          {!picked && <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={messages} strategy={verticalListSortingStrategy}>
              <ol className="grid gap-1.5">
                {messages.map((message) => (
                  <MessageRow
                    key={message.id}
                    message={message}
                    selected={selected === message.id}
                    onSelect={() => setSelected(message.id)}
                    onDelete={() => undoable("Message deleted", () => deleteMessages([message.id]))}
                    onDuplicate={() => setSelected(duplicateMessages([message.id])[0])}
                    onMoreEmoji={() => setEmojiFor(message.id)}
                  />
                ))}
              </ol>
            </SortableContext>
          </DndContext>}
        </Section>
      </div>
      {picked ? (
        <PickedActions
          count={picked.length}
          total={messages.length}
          onPickAll={(all) => pick(all ? messages.map((m) => m.id) : [])}
          onDuplicate={() => pick(duplicateMessages(picked))}
          onDelete={() => {
            undoable(picked.length === 1 ? "Message deleted" : `${picked.length} messages deleted`, () => deleteMessages(picked));
            pick([]);
          }}
        />
      ) : (
        <Composer />
      )}

      <Dialog open={emojiFor !== null} onOpenChange={(open) => !open && setEmojiFor(null)}>
        <DialogContent title="Add a reaction" description="Pick any emoji to put on this message.">
          <EmojiPicker
            theme={resolvedTheme as Theme}
            width="100%"
            height={380}
            previewConfig={{ showPreview: false }}
            onEmojiClick={({ emoji }) => {
              const message = messages.find((m) => m.id === emojiFor);
              if (message) {
                const others = (message.reactions ?? []).filter((r) => r.emoji !== emoji);
                const count = message.reactions?.find((r) => r.emoji === emoji)?.count ?? 0;
                updateMessage(message.id, { reactions: [...others, { emoji, count: count + 1 }] });
              }
              setEmojiFor(null);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** Takes the composer's place while messages are being picked. */
function PickedActions({
  count,
  total,
  onPickAll,
  onDuplicate,
  onDelete,
}: {
  count: number;
  total: number;
  onPickAll: (all: boolean) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const all = count === total;
  return (
    <div role="toolbar" aria-label="Selected messages" className="border-t bg-card px-4 py-3 lg:px-5">
      <div className="mb-2 flex h-10 items-center justify-between">
        <span role="status" className="text-sm font-semibold tabular-nums">{count} of {total} selected</span>
        <Button variant="ghost" className="max-lg:h-11" onClick={() => onPickAll(!all)}>{all ? "Deselect all" : "Select all"}</Button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" className="max-lg:h-11" disabled={count === 0} onClick={onDuplicate}><Copy /> Duplicate</Button>
        <Button variant="secondary" className="hover:text-destructive max-lg:h-11" disabled={count === 0} onClick={onDelete}><Trash2 /> Delete</Button>
      </div>
    </div>
  );
}

/** Adds messages from either side. */
function Composer() {
  const addMessage = useChatStore((s) => s.addMessage);
  const [sender, setSender] = useState<Sender>("them");
  const [text, setText] = useState("");
  const [image, setImage] = useState<string>();
  const input = useRef<HTMLTextAreaElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const empty = !text.trim() && !image;

  const add = () => {
    if (empty) return;
    addMessage({ text: text.trim(), image, sender, time: clock(), status: "read" });
    setText("");
    setImage(undefined);
  };

  // Ctrl+Enter reaches the composer from anywhere in the editor
  useEffect(() => {
    const onKeyDown = (e: WindowEventMap["keydown"]) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && e.target !== input.current) {
        e.preventDefault();
        add();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        add();
      }}
      className="border-t bg-card px-4 py-3 lg:px-5"
    >
      <div className="mb-2 flex items-center gap-2">
        <Segmented
          label="Who is writing"
          value={sender}
          onChange={setSender}
          options={[
            { value: "them", label: "Them" },
            { value: "me", label: "Me", className: "has-checked:bg-primary has-checked:text-primary-foreground" },
          ]}
          className="flex-1"
        />
        <Button variant="ghost" size="icon" aria-label="Attach an image" title="Attach an image" onClick={() => file.current?.click()}>
          <ImagePlus />
        </Button>
      </div>
      {image && (
        <div className="relative mb-2 w-fit">
          {/* eslint-disable-next-line @next/next/no-img-element -- a data URL */}
          <img src={image} alt="Attached" className="h-16 rounded-lg object-cover" />
          <button
            type="button"
            aria-label="Remove attached image"
            onClick={() => setImage(undefined)}
            className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full bg-foreground text-background"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}
      <div className="flex items-end gap-2">
        <Textarea
          ref={input}
          rows={1}
          data-draft
          aria-label="New message"
          placeholder={sender === "me" ? "Write as me" : "Write as them"}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              add();
            }
          }}
          className="max-h-32 min-h-10 py-[0.4375rem] leading-6"
        />
        <Button type="submit" size="icon" aria-label="Add message" title="Add message (Enter)" disabled={empty} className="lg:size-10">
          <ArrowUp strokeWidth={2.5} />
        </Button>
      </div>
      <input
        ref={file}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const picked = e.target.files?.[0];
          e.target.value = "";
          if (picked) setImage(await readImage(picked));
        }}
      />
    </form>
  );
}

const COUNTS = [
  ["likes", "Likes"],
  ["comments", "Comments"],
  ["shares", "Shares"],
] as const;

function PostContent() {
  const post = useChatStore((s) => s.postConfig);
  const updatePost = useChatStore((s) => s.updatePostConfig);

  return (
    <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain">
      <Section title="Author">
        <PersonFields showStatus={false} />
      </Section>
      <Section title="Post">
        <div className="grid gap-4">
          <Field label="Text" htmlFor="post-text">
            <Textarea id="post-text" value={post.text} placeholder="What does the post say?" onChange={(e) => updatePost({ text: e.target.value })} className="min-h-28" />
          </Field>
          <Field label="Image">
            {post.image && (
              // eslint-disable-next-line @next/next/no-img-element -- a data URL or any host
              <img src={post.image} alt="" className="max-h-40 w-full rounded-xl object-cover" />
            )}
            <ImagePicker value={post.image} onChange={(image) => updatePost({ image })} label="post image" />
          </Field>
          <div className="grid grid-cols-3 gap-2">
            {COUNTS.map(([key, label]) => (
              <Field key={key} label={label} htmlFor={`post-${key}`}>
                <Input id={`post-${key}`} autoComplete="off" value={post[key]} placeholder="0" onChange={(e) => updatePost({ [key]: e.target.value })} />
              </Field>
            ))}
          </div>
        </div>
      </Section>
    </div>
  );
}
