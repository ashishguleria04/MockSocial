"use client";

import { Camera, Check, CheckCheck, ChevronLeft, Mic, Phone, Plus, SendHorizontal, Sticker, Video } from "lucide-react";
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

export const WhatsAppSkin = () => {
  const { contact, messages, isDarkMode, isTyping, theme, wallpaper } = useSkin();
  const composer = useComposer();
  const bar = isDarkMode ? "bg-[#161717]" : "bg-white";

  return (
    <div className={cn("flex h-full flex-col font-phone", isDarkMode ? "text-[#fafafa]" : "text-[#0a0a0a]")}>
      <div className={bar}>
        <StatusBar />
        <div className={cn("flex h-[50px] items-center gap-[10px] border-b pl-[6px] pr-[16px]", isDarkMode ? "border-white/8" : "border-black/8")}>
          <ChevronLeft className="-mr-[8px] size-[30px]" strokeWidth={1.8} />
          <SkinAvatar size={37} />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[16px] font-semibold leading-[20px]">{contact.name}</div>
            <div className={cn("truncate text-[12px] leading-[15px]", isTyping ? "text-(--app-accent)" : "opacity-55")}>
              {isTyping ? "typing…" : contact.status}
            </div>
          </div>
          <Video className="size-[25px]" strokeWidth={1.6} />
          <Phone className="ml-[8px] size-[21px]" strokeWidth={1.7} />
        </div>
      </div>

      <div className={cn("relative flex min-h-0 flex-1 flex-col", !wallpaper && (isDarkMode ? "bg-[#0b0c0c]" : "bg-[#f3ede4]"))}>
        {!wallpaper && (
          <div
            className={cn("absolute inset-0 bg-[url(/patterns/doodle.svg)] bg-[length:260px]", isDarkMode ? "opacity-[0.07] invert" : "opacity-[0.09]")}
          />
        )}
        <MessageList text={[16, 21]} className="relative px-[13px] pb-[10px] pt-[10px]">
          <div
            className={cn(
              "mx-auto mb-[10px] rounded-[8px] px-[11px] py-[4px] text-[12.500px] font-medium leading-[17px] shadow-[0_1px_0.500px_rgba(0,0,0,0.12)]",
              isDarkMode ? "bg-[#1d1f1f] text-white/65" : "bg-white text-black/60",
            )}
          >
            Today
          </div>

          {messages.map((msg, i) => {
            const { isMe, last, quoted } = describe(messages, i);
            const meta = (
              <>
                <span className="opacity-55">{msg.time}</span>
                {isMe && (
                  <span className={msg.status !== "read" ? "opacity-50" : theme.me.custom ? "" : "text-[#0a95f5]"}>
                    {msg.status === "sent" ? <Check className="size-[15px]" /> : <CheckCheck className="size-[15px]" />}
                  </span>
                )}
              </>
            );
            return (
              <div
                key={msg.id}
                data-message
                className={cn("relative w-fit max-w-[80%]", isMe && "ml-auto", last ? "mb-[8px]" : "mb-[2px]", msg.reactions?.length && "mb-[26px]")}
              >
                {last && <Tail side={msg.sender} />}
                <div className="relative rounded-[15px] px-[10px] py-[6px] shadow-[0_1px_0.500px_rgba(0,0,0,0.1)]" style={bubble(theme, msg.sender, last)}>
                  {quoted && <Quote message={quoted} accent={theme[msg.sender].custom ? "currentColor" : quoted.sender === "me" ? theme.accent : "#a254c8"} className="-mx-[5px] -mt-[1px]" />}
                  {msg.image && <Photo src={msg.image} className="-mx-[6px] mb-[3px] max-h-[260px] w-[calc(100%+12px)] max-w-none rounded-[11px]" />}
                  <TextWithMeta text={msg.text}>{meta}</TextWithMeta>
                </div>
                <Reactions
                  message={msg}
                  className={cn(
                    "absolute -bottom-[20px] border",
                    isMe ? "right-[10px]" : "left-[10px]",
                    isDarkMode ? "border-[#0b0c0c] bg-[#242626]" : "border-black/5 bg-white",
                  )}
                />
              </div>
            );
          })}

          {isTyping && (
            <div className="relative w-fit">
              <Tail side="them" />
              <div className="relative rounded-[15px] px-[14px] py-[12px]" style={bubble(theme, "them", true)}>
                <TypingDots className="opacity-50" />
              </div>
            </div>
          )}
        </MessageList>
      </div>

      <div className={cn("flex items-center gap-[12px] px-[12px] pb-[var(--safe-bottom)] pt-[7px]", bar)}>
        <Plus className="size-[26px] shrink-0" strokeWidth={1.7} />
        <div className={cn("flex h-[36px] min-w-0 flex-1 items-center rounded-full border pl-[13px] pr-[9px]", isDarkMode ? "border-white/12 bg-[#242626]" : "border-black/12 bg-white")}>
          <ComposerInput composer={composer} placeholder="" />
          <Sticker className="size-[21px] shrink-0 opacity-70" strokeWidth={1.6} />
        </div>
        <SendSlot
          composer={composer}
          button={<span className="grid size-[34px] place-items-center rounded-full bg-(--app-accent) text-(--app-on-accent)"><SendHorizontal className="size-[18px] fill-current" /></span>}
        >
          <Camera className="size-[24px] shrink-0" strokeWidth={1.6} />
          <Mic className="size-[23px] shrink-0" strokeWidth={1.6} />
        </SendSlot>
      </div>
    </div>
  );
};
