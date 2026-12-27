"use client";

import { Camera, ChevronLeft, Mic, Phone, Plus, SendHorizontal, Smile, Video } from "lucide-react";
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
  TypingDots,
  useComposer,
} from "./kit";

const FALLBACK = "bg-[#f1d9e6] text-[#8c2f5f]";

export const TeamsSkin = () => {
  const { contact, messages, isDarkMode, isTyping, theme, wallpaper } = useSkin();
  const composer = useComposer();
  const bar = isDarkMode ? "bg-[#292929]" : "bg-white";
  const purple = "text-(--app-accent)";

  return (
    <div className={cn("flex h-full flex-col font-phone", isDarkMode ? "text-white" : "text-[#242424]", !wallpaper && (isDarkMode ? "bg-[#1f1f1f]" : "bg-[#f5f5f5]"))}>
      <div className={cn("border-b", bar, isDarkMode ? "border-black/40" : "border-black/8")}>
        <StatusBar />
        <div className="flex h-[50px] items-center gap-[10px] pl-[6px] pr-[16px]">
          <ChevronLeft className={cn("-mr-[4px] size-[30px]", purple)} strokeWidth={1.9} />
          <span className="relative">
            <SkinAvatar size={34} fallback={FALLBACK} />
            <span className={cn("absolute -bottom-[1px] -right-[1px] grid size-[13px] place-items-center rounded-full border-2 bg-[#6bb700]", isDarkMode ? "border-[#292929]" : "border-white")} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[16px] font-semibold leading-[20px]">{contact.name}</div>
            <div className="truncate text-[12px] leading-[15px] opacity-60">{contact.status}</div>
          </div>
          <Video className={cn("size-[25px]", purple)} strokeWidth={1.6} />
          <Phone className={cn("ml-[10px] size-[21px]", purple)} strokeWidth={1.7} />
        </div>
      </div>

      <MessageList text={[15, 21]} className="px-[13px] pb-[8px] pt-[12px]">
        <div className="mb-[4px] text-center text-[12px] font-medium opacity-60">Today</div>

        {messages.map((msg, i) => {
          const { isMe, first, quoted } = describe(messages, i);
          return (
            <div
              key={msg.id}
              data-message
              className={cn("flex gap-[8px]", isMe && "justify-end", first ? "mt-[11px]" : "mt-[3px]", msg.reactions?.length && "mb-[14px]")}
            >
              {!isMe && (first ? <SkinAvatar size={28} fallback={FALLBACK} className="mt-[19px]" /> : <span className="w-[28px] shrink-0" />)}
              <div className={cn("flex max-w-[78%] flex-col", isMe ? "items-end" : "items-start")}>
                {first && (
                  <div className="mb-[3px] flex gap-[6px] text-[12px] leading-[16px] opacity-65">
                    {!isMe && <span className="truncate">{contact.name.split(" ")[0]}</span>}
                    <span>{msg.time}</span>
                  </div>
                )}
<<<<<<< HEAD
                <div className="relative max-w-full rounded-[8px] px-[11px] py-[7px]" style={bubble(isMe ? meColor : themColor)}>
                  {quoted && <Quote message={quoted} accent="#7f85f5" className="rounded-[4px]" />}
=======
                <div className="relative rounded-[8px] px-[11px] py-[7px]" style={bubble(theme, msg.sender)}>
                  {quoted && <Quote message={quoted} accent={theme[msg.sender].custom ? "currentColor" : theme.accent} className="rounded-[4px]" />}
>>>>>>> 956e474 (feat(skins): draw every chat with the custom theme)
                  {msg.image && <Photo src={msg.image} className="mb-[3px] max-h-[240px] rounded-[4px]" />}
                  {msg.text && <span className="whitespace-pre-wrap break-words">{msg.text}</span>}
                  <Reactions message={msg} className={cn("absolute -bottom-[16px] right-[4px] shadow-[0_1px_3px_rgba(0,0,0,0.18)]", isDarkMode ? "bg-[#3d3d3d]" : "bg-white")} />
                </div>
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="mt-[11px] flex items-center gap-[8px]">
            <SkinAvatar size={28} fallback={FALLBACK} />
            <div className="rounded-[8px] px-[12px] py-[12px]" style={bubble(theme, "them")}><TypingDots className={cn("opacity-80", purple)} /></div>
          </div>
        )}
      </MessageList>

      <div className={cn("flex items-center gap-[11px] px-[13px] pb-[var(--safe-bottom)] pt-[8px]", bar, purple)}>
        <Plus className="size-[25px] shrink-0" strokeWidth={1.7} />
        <div className={cn("flex h-[38px] min-w-0 flex-1 items-center rounded-full pl-[14px] pr-[10px]", isDarkMode ? "bg-[#1f1f1f]" : "bg-[#f0f0f0]")}>
          <ComposerInput composer={composer} placeholder="Type a message" className={cn("placeholder:text-current/55", isDarkMode ? "text-white" : "text-[#242424]")} />
          <Smile className="size-[21px] shrink-0" strokeWidth={1.7} />
        </div>
        <SendSlot composer={composer} button={<SendHorizontal className="size-[24px] fill-current" strokeWidth={1.5} />}>
          <Camera className="size-[24px] shrink-0" strokeWidth={1.6} />
          <Mic className="size-[22px] shrink-0" strokeWidth={1.6} />
        </SendSlot>
      </div>
    </div>
  );
};
