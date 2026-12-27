"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { useSkin } from "@/components/phone/skin-data";
import { textOn } from "@/lib/platform-colors";
import type { SkinTheme } from "@/lib/theme";
import { clock, cn } from "@/lib/utils";
import type { Message, Sender } from "@/store/useChatStore";

/* Parts every skin shares. A skin decides how these look, the kit decides how they behave. */

/** "Nadia Rahman" becomes "nadiarahman", or "nadia_rahman" with a separator */
export const handle = (name: string, separator = "") =>
  name.trim().toLowerCase().replace(/\s+/g, separator) || "username";

/** Corners of a bubble that tucks into its neighbors on the sender's side */
export const corners = (isMe: boolean, radius: number, top: number, bottom: number) =>
  isMe ? `${radius}px ${top}px ${bottom}px ${radius}px` : `${top}px ${radius}px ${radius}px ${bottom}px`;

/** A bubble's colors, and its corners if the custom theme sets them. Spread it last. */
export const bubble = (theme: SkinTheme, side: Sender, tail = false): CSSProperties => ({
  backgroundColor: theme[side].bubble,
  color: theme[side].text ?? textOn(theme[side].bubble),
  // A tail only joins up with a corner that is not too round
  ...(theme.radius !== null && { borderRadius: corners(side === "me", theme.radius, theme.radius, tail ? Math.min(theme.radius, 18) : theme.radius) }),
});

/** Where a message sits in a run of messages from the same sender, plus what it replies to. */
export function describe(messages: Message[], index: number) {
  const message = messages[index];
  return {
    isMe: message.sender === "me",
    first: messages[index - 1]?.sender !== message.sender,
    last: messages[index + 1]?.sender !== message.sender,
    quoted: message.replyToId ? messages.find((m) => m.id === message.replyToId) : undefined,
  };
}

export function SkinAvatar({
  size,
  className,
  fallback = "bg-[#c9ccd1] text-white",
}: {
  size: number;
  className?: string;
  fallback?: string;
}) {
  const { contact } = useSkin();
  const style = { width: size, height: size, fontSize: size * 0.42 };
  if (contact.avatar) {
    // eslint-disable-next-line @next/next/no-img-element -- user images are data URLs or arbitrary hosts, and exports need a plain <img>
    return <img src={contact.avatar} alt="" style={style} className={cn("shrink-0 rounded-full object-cover", className)} />;
  }
  return (
    <span
      style={style}
      className={cn("grid shrink-0 place-items-center rounded-full font-semibold leading-none", fallback, className)}
    >
      {[...contact.name.trim()][0]?.toUpperCase() ?? "?"}
    </span>
  );
}

export function Photo({ src, className }: { src: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- see SkinAvatar
  return <img src={src} alt="" className={cn("block max-w-full object-cover", className)} />;
}

/** Scrolling chat area. Keeps the newest message in view. `text` is the size and line height of messages. */
export function MessageList({
  children,
  className,
  text: [size, line],
}: {
  children: ReactNode;
  className?: string;
  text: [number, number];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { messages, isTyping, showKeyboard, theme } = useSkin();
  const count = messages.length;

  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [count, isTyping, showKeyboard]);

  return (
    <div ref={ref} data-scroll className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
      <div
        className={cn("flex min-h-full flex-col", className)}
        style={{ fontSize: size * theme.textScale, lineHeight: `${line * theme.textScale}px` }}
      >
        {children}
      </div>
    </div>
  );
}

/** Scrolling area for posts, which are read from the top. */
export function PostBody({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div data-scroll className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
      <div className={cn("flex min-h-full flex-col", className)}>{children}</div>
    </div>
  );
}

export function TypingDots({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-[4px]", className)} aria-label="typing">
      {[0, 160, 320].map((delay) => (
        <span
          key={delay}
          className="size-[7px] animate-typing rounded-full bg-current"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </span>
  );
}

export function Reactions({ message, className }: { message: Message; className?: string }) {
  if (!message.reactions?.length) return null;
  return (
    <span className={cn("flex w-max items-center gap-[3px] rounded-full px-[6px] py-[2px] text-[13px] leading-[1.35]", className)}>
      {message.reactions.map((r, i) => (
        <span key={i} className="flex items-center gap-[2px]">
          {r.emoji}
          {r.count > 1 && <span className="text-[11px] font-semibold opacity-70">{r.count}</span>}
        </span>
      ))}
    </span>
  );
}

/** The quoted message inside a reply. Border and name take `accent`. */
export function Quote({
  message,
  accent,
  className,
}: {
  message: Message;
  accent?: string;
  className?: string;
}) {
  const { contact } = useSkin();
  return (
    <span
      className={cn("mb-[5px] block overflow-hidden rounded-[7px] border-l-[3px] bg-current/8 px-[8px] py-[4px] text-[13px] leading-[17px]", className)}
      style={{ borderColor: accent }}
    >
      <span className="block font-semibold" style={{ color: accent }}>
        {message.sender === "me" ? "You" : contact.name}
      </span>
      <span className="block truncate opacity-70">{message.text || "Photo"}</span>
    </span>
  );
}

/** Text that flows around its own timestamp, as in WhatsApp, Telegram and Signal. */
export function TextWithMeta({ text, children }: { text: string; children: ReactNode }) {
  return (
    <span className="flow-root whitespace-pre-wrap break-words">
      {text}
      <span className="float-right ml-[9px] mt-[7px] flex items-center gap-[3px] text-[11px] leading-[14px]">{children}</span>
    </span>
  );
}

/** The little hook at the bottom corner of a bubble. */
export function Tail({ side }: { side: Sender }) {
  const { theme } = useSkin();
  return (
    <svg
      viewBox="0 0 12 18"
      aria-hidden="true"
      className={cn("absolute bottom-0 h-[18px] w-[12px]", side === "me" ? "-right-[5px]" : "-left-[5px] -scale-x-100")}
      style={{ fill: theme[side].bubble }}
    >
      <path d="M0 0v18c4.500 0.300 8.500-.100 11.700-1.500C8.600 14.900 7 11.500 7 7V0z" />
    </svg>
  );
}

/** Lets people type straight into the phone. Does nothing in read-only previews. */
export function useComposer() {
  const { addMessage } = useSkin();
  const [value, setValue] = useState("");

  const send = (message: Partial<Pick<Message, "text" | "image">>) =>
    addMessage?.({ text: "", sender: "me", time: clock(), status: "sent", ...message });

  return {
    live: Boolean(addMessage),
    value,
    setValue,
    send,
    submit: () => {
      if (!value.trim()) return;
      send({ text: value.trim() });
      setValue("");
    },
  };
}

type Composer = ReturnType<typeof useComposer>;

export function ComposerInput({
  composer,
  placeholder,
  className,
}: {
  composer: Composer;
  placeholder: string;
  className?: string;
}) {
  return (
    <input
      type="text"
      data-draft
      aria-label="Type a message in the phone"
      autoComplete="off"
      placeholder={placeholder}
      value={composer.value}
      disabled={!composer.live}
      onChange={(e) => composer.setValue(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.stopPropagation();
          composer.submit();
        }
      }}
      className={cn("min-w-0 flex-1 bg-transparent text-[16px] outline-none focus-visible:outline-none", className)}
    />
  );
}

/** Shows `children` until something is typed, then a send button in its place. */
export function SendSlot({
  composer,
  button,
  children,
}: {
  composer: Composer;
  button: ReactNode;
  children?: ReactNode;
}) {
  if (!composer.value.trim()) return children;
  return (
    <button type="button" aria-label="Send message" onClick={composer.submit} className="grid shrink-0 place-items-center">
      {button}
    </button>
  );
}
