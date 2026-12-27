"use client";

import { ArrowUp, Check, CheckCheck, ChevronLeft, Mic, Paperclip, Sticker } from "lucide-react";
import { useSkin } from "@/components/phone/skin-data";
import { StatusBar } from "@/components/phone/StatusBar";
import { cn } from "@/lib/utils";
import {
  bubble,
  ComposerInput,
  describe,
  MessageList,
  Photo,
  Quote,
  Reactions,
  SendSlot,
  SkinAvatar,
  Tail,
  TextWithMeta,
  TypingDots,
  useComposer,
} from "./kit";

export const TelegramSkin = () => {
  const { contact, messages, isDarkMode, isTyping, theme, wallpaper } = useSkin();
  const composer = useComposer();
  const bar = isDarkMode ? "bg-[#1c1c1d]" : "bg-[#f7f7f7]";
  const blue = "text-(--app-accent)";

  return (
    <div className={cn("flex h-full flex-col font-phone", isDarkMode ? "text-white" : "text-black")}>
      <div className={cn("border-b", bar, isDarkMode ? "border-white/10" : "border-black/12")}>
        <StatusBar />
        <div className="flex h-[46px] items-center gap-[8px] pl-[2px] pr-[12px]">
          <span className={cn("flex w-[72px] items-center text-[17px]", blue)}>
            <ChevronLeft className="-mr-[4px] size-[32px] shrink-0" strokeWidth={2} />
            Chats
          </span>
          <div className="min-w-0 flex-1 text-center">
            <div className="truncate text-[17px] font-semibold leading-[20px]">{contact.name}</div>
            <div className={cn("truncate text-[13px] leading-[16px]", isTyping ? blue : "opacity-50")}>
              {isTyping ? "typing…" : contact.status}
            </div>
          </div>
          <span className="flex w-[72px] justify-end">
            <SkinAvatar size={37} fallback="bg-[linear-gradient(#ffc95c,#fe9d44)] text-white" />
          </span>
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1 flex-col">
        {!wallpaper && (
          <>
            <div className={cn("absolute inset-0", isDarkMode ? "bg-[#0e0e10]" : "bg-[linear-gradient(160deg,#d6dca4,#94c69a_45%,#8abf8b_65%,#d9dfa0)]")} />
            <div className={cn("absolute inset-0 bg-[url(/patterns/doodle.svg)] bg-[length:240px]", isDarkMode ? "opacity-[0.09] invert" : "opacity-[0.14]")} />
          </>
        )}
        <MessageList text={[16, 21]} className="relative px-[12px] pb-[8px] pt-[8px]">
          <div className="mx-auto mb-[8px] rounded-full bg-black/25 px-[10px] py-[2px] text-[13px] font-medium leading-[19px] text-white">Today</div>

          {messages.map((msg, i) => {
            const { isMe, last, quoted } = describe(messages, i);
            // My own green bubble has green details. In another color, they take the text's color.
            const { custom } = theme[msg.sender];
            const accent = custom ? "currentColor" : !isMe ? theme.accent : isDarkMode ? "#a9cdf0" : "#3fa33f";
            return (
              <div key={msg.id} data-message className={cn("relative w-fit max-w-[80%]", isMe && "ml-auto", last ? "mb-[7px]" : "mb-[2px]")}>
                {last && <Tail side={msg.sender} />}
                <div className="relative overflow-hidden rounded-[16px] px-[11px] py-[6px]" style={bubble(theme, msg.sender, last)}>
                  {quoted && <Quote message={quoted} accent={accent} className="-mx-[4px]" />}
                  {msg.image && <Photo src={msg.image} className="-mx-[11px] -mt-[6px] mb-[4px] max-h-[260px] w-[calc(100%+22px)] max-w-none" />}
                  <TextWithMeta text={msg.text}>
                    <span style={{ color: isMe ? accent : undefined }} className={isMe ? "" : "opacity-45"}>{msg.time}</span>
                    {isMe && (
                      <span style={{ color: accent }}>
                        {msg.status === "read" ? <CheckCheck className="size-[15px]" /> : <Check className="size-[14px]" />}
                      </span>
                    )}
                  </TextWithMeta>
                  {msg.reactions?.length ? (
                    <Reactions message={msg} className={cn("mb-[2px] mt-[5px]", custom ? "bg-current/15" : isMe && !isDarkMode ? "bg-[#c3edab]" : "bg-[#3e88f7]/18")} />
                  ) : null}
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="relative w-fit">
              <Tail side="them" />
              <div className="relative rounded-[16px] px-[14px] py-[12px]" style={bubble(theme, "them", true)}>
                <TypingDots className="opacity-45" />
              </div>
            </div>
          )}
        </MessageList>
      </div>

      <div className={cn("flex items-center gap-[9px] border-t px-[10px] pb-[var(--safe-bottom)] pt-[7px]", bar, isDarkMode ? "border-white/10" : "border-black/12")}>
        <Paperclip className="size-[25px] shrink-0 -rotate-45 opacity-55" strokeWidth={1.6} />
        <div className={cn("flex h-[35px] min-w-0 flex-1 items-center rounded-full border pl-[13px] pr-[8px]", isDarkMode ? "border-white/12 bg-[#060606]" : "border-black/12 bg-white")}>
          <ComposerInput composer={composer} placeholder="Message" className="placeholder:text-current/35" />
          <Sticker className="size-[21px] shrink-0 opacity-50" strokeWidth={1.6} />
        </div>
        <SendSlot
          composer={composer}
          button={<span className="grid size-[33px] place-items-center rounded-full bg-(--app-accent) text-(--app-on-accent)"><ArrowUp className="size-[20px]" strokeWidth={2.6} /></span>}
        >
          <Mic className="size-[25px] shrink-0 opacity-55" strokeWidth={1.6} />
        </SendSlot>
      </div>
    </div>
  );
};
