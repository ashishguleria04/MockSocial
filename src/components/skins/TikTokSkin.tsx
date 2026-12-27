"use client";

import { ChevronLeft, Ellipsis, Flag, Mic, Plus, SendHorizontal, Smile } from "lucide-react";
import { useSkin } from "@/components/phone/skin-data";
import { StatusBar } from "@/components/phone/StatusBar";
import { cn } from "@/lib/utils";
import {
  bubble,
  ComposerInput,
  describe,
  handle,
  MessageList,
  Photo,
  Quote,
  Reactions,
  SendSlot,
  SkinAvatar,
  TypingDots,
  useComposer,
} from "./kit";

export const TikTokSkin = () => {
  const { contact, messages, isDarkMode, isTyping, meColor, themColor, wallpaper } = useSkin();
  const composer = useComposer();
  const surface = isDarkMode ? "bg-[#121212]" : "bg-white";

  return (
    <div className={cn("flex h-full flex-col font-phone", isDarkMode ? "text-[#f6f6f6]" : "text-[#161823]", !wallpaper && surface)}>
      <div className={cn("border-b", surface, isDarkMode ? "border-white/10" : "border-black/8")}>
        <StatusBar />
        <div className="flex h-[50px] items-center gap-[10px] pl-[8px] pr-[16px]">
          <ChevronLeft className="size-[28px]" strokeWidth={2} />
          <SkinAvatar size={34} />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[16px] font-semibold leading-[20px]">{contact.name}</div>
            <div className="truncate text-[12px] leading-[15px] opacity-50">{contact.status}</div>
          </div>
          <Flag className="size-[22px]" strokeWidth={1.8} />
          <Ellipsis className="ml-[8px] size-[24px]" strokeWidth={2} />
        </div>
      </div>

      <MessageList className="px-[13px] pb-[8px] pt-[16px] text-[15px] leading-[20px]">
        <div className="mb-[16px] flex flex-col items-center">
          <SkinAvatar size={62} />
          <div className="mt-[8px] max-w-full truncate text-[16px] font-semibold">{contact.name}</div>
          <div className="max-w-full truncate text-[13px] opacity-55">@{handle(contact.name)}</div>
        </div>
        <div className="mb-[12px] text-center text-[12px] opacity-50">Today {messages[0]?.time}</div>

        {messages.map((msg, i) => {
          const { isMe, last, quoted } = describe(messages, i);
          return (
            <div
              key={msg.id}
              data-message
              className={cn("flex items-end gap-[8px]", isMe && "justify-end", last ? "mb-[12px]" : "mb-[4px]", msg.reactions?.length && "mb-[24px]")}
            >
              {!isMe && (last ? <SkinAvatar size={30} /> : <span className="w-[30px] shrink-0" />)}
              <div className="relative max-w-[74%]">
                {msg.image && <Photo src={msg.image} className="mb-[3px] max-h-[260px] rounded-[12px]" />}
                {(msg.text || quoted) && (
                  <div
                    className={cn("w-fit max-w-full rounded-[14px] px-[13px] py-[9px]", isMe && "ml-auto")}
                    style={{
                      ...bubble(isMe ? meColor : themColor),
                      borderBottomRightRadius: isMe && last ? 4 : undefined,
                      borderBottomLeftRadius: !isMe && last ? 4 : undefined,
                    }}
                  >
                    {quoted && <Quote message={quoted} accent="currentColor" />}
                    <span className="whitespace-pre-wrap break-words">{msg.text}</span>
                  </div>
                )}
                <Reactions
                  message={msg}
                  className={cn("absolute -bottom-[17px] border-2", isMe ? "right-[4px]" : "left-[4px]", isDarkMode ? "border-[#121212] bg-[#2f2f2f]" : "border-white bg-[#f1f1f2]")}
                />
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-end gap-[8px]">
            <SkinAvatar size={30} />
            <div className="rounded-[14px] rounded-bl-[4px] px-[14px] py-[13px]" style={bubble(themColor)}><TypingDots className="opacity-45" /></div>
          </div>
        )}
      </MessageList>

      <div className={cn("flex items-center gap-[10px] border-t px-[12px] pb-[var(--safe-bottom)] pt-[8px]", surface, isDarkMode ? "border-white/10" : "border-black/8")}>
        <div className={cn("flex h-[40px] min-w-0 flex-1 items-center gap-[10px] rounded-full pl-[15px] pr-[12px]", isDarkMode ? "bg-[#2f2f2f]" : "bg-[#f1f1f2]")}>
          <ComposerInput composer={composer} placeholder="Send a message…" className="placeholder:text-current/45" />
          <Smile className="size-[22px] shrink-0" strokeWidth={1.8} />
          <Mic className="size-[21px] shrink-0" strokeWidth={1.8} />
        </div>
        <SendSlot
          composer={composer}
          button={<span className="grid size-[38px] place-items-center rounded-full bg-[#fe2c55] text-white"><SendHorizontal className="size-[19px] fill-current" /></span>}
        >
          <span className="grid size-[26px] shrink-0 place-items-center rounded-full border-2 border-current"><Plus className="size-[16px]" strokeWidth={2.4} /></span>
        </SendSlot>
      </div>
    </div>
  );
};
