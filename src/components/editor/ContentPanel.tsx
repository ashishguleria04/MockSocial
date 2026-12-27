"use client";

import { closestCenter, DndContext, type DragEndEvent, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import type { Theme } from "emoji-picker-react";
import { ArrowUp, ImagePlus, X } from "lucide-react";
import { useTheme } from "next-themes";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/controls";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { clock, readImage } from "@/lib/utils";
import { type Sender, useChatStore } from "@/store/useChatStore";
import { ImagePicker } from "./ImagePicker";
import { MessageRow } from "./MessageRow";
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
  const { messages, setMessages, reorderMessages, deleteMessage, updateMessage } = useChatStore(
    useShallow((s) => ({
      messages: s.messages,
      setMessages: s.setMessages,
      reorderMessages: s.reorderMessages,
      deleteMessage: s.deleteMessage,
      updateMessage: s.updateMessage,
    })),
  );
  const undoable = useUndoable();
  const { resolvedTheme } = useTheme();
  const [selected, setSelected] = useState<string | null>(null);
  const [emojiFor, setEmojiFor] = useState<string | null>(null);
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

  const duplicate = (id: string) => {
    const index = messages.findIndex((m) => m.id === id);
    const copy = { ...messages[index], id: crypto.randomUUID() };
    setMessages(messages.toSpliced(index + 1, 0, copy));
    setSelected(copy.id);
  };

  return (
    <>
      <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <Section title="Contact">
          <PersonFields showStatus />
        </Section>
        <Section
          title="Messages"
          action={
            messages.length > 0 && (
              <Button variant="ghost" size="sm" onClick={() => undoable("Messages cleared", () => setMessages([]))}>
                Clear all
              </Button>
            )
          }
        >
          {messages.length === 0 && (
            <p className="text-sm leading-relaxed text-muted-foreground">
              No messages yet. Write the first one below, or start from a template in the Library.
            </p>
          )}
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={messages} strategy={verticalListSortingStrategy}>
              <ol className="grid gap-1.5">
                {messages.map((message) => (
                  <MessageRow
                    key={message.id}
                    message={message}
                    selected={selected === message.id}
                    onSelect={() => setSelected(message.id)}
                    onDelete={() => undoable("Message deleted", () => deleteMessage(message.id))}
                    onDuplicate={() => duplicate(message.id)}
                    onMoreEmoji={() => setEmojiFor(message.id)}
                  />
                ))}
              </ol>
            </SortableContext>
          </DndContext>
        </Section>
      </div>
      <Composer />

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
    </>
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
    const onKeyDown = (e: KeyboardEvent) => {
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
