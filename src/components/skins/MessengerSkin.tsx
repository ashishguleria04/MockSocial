"use client";

import { Camera, ChevronLeft, CirclePlus, Image as ImageIcon, Mic, Phone, SendHorizontal, Smile, ThumbsUp, Video } from "lucide-react";
import { useSkin } from "@/components/phone/skin-data";
import { StatusBar } from "@/components/phone/StatusBar";
import { cn } from "@/lib/utils";
import {
  bubble,
  ComposerInput,
  describe,
  MessageList,
  Photo,
  Reactions,
  SendSlot,
  SkinAvatar,
  TypingDots,
  useComposer,
} from "./kit";

const BLUE = "text-[#0a7cff]";
const FALLBACK = "bg-[#d8dadf] text-[#65676b]";

export const MessengerSkin = () => {
  const { contact, messages, isDarkMode, isTyping, meColor, themColor, wallpaper } = useSkin();
  const composer = useComposer();
  const surface = isDarkMode ? "bg-black" : "bg-white";

  return (
    <div className={cn("flex h-full flex-col font-phone", isDarkMode ? "text-[#e4e6eb]" : "text-[#050505]", !wallpaper && surface)}>
      <div className={cn("shadow-[0_1px_3px_rgba(0,0,0,0.08)]", surface)}>
        <StatusBar />
        <div className="flex h-[50px] items-center gap-[9px] pl-[4px] pr-[16px]">
          <ChevronLeft className={cn("-mr-[4px] size-[32px]", BLUE)} strokeWidth={2.1} />
          <span className="relative">
            <SkinAvatar size={36} fallback={FALLBACK} />
            <span className={cn("absolute -bottom-[1px] -right-[1px] size-[13px] rounded-full border-2 bg-[#31a24c]", isDarkMode ? "border-black" : "border-white")} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[17px] font-semibold leading-[20px]">{contact.name}</div>
            <div className="truncate text-[12px] leading-[15px] opacity-55">{contact.status}</div>
          </div>
          <Phone className={cn("size-[22px] fill-current", BLUE)} strokeWidth={1} />
          <Video className={cn("ml-[10px] size-[27px] fill-current", BLUE)} strokeWidth={1} />
        </div>
      </div>

      <MessageList className="px-[12px] pb-[8px] pt-[12px] text-[16px] leading-[21px]">
        <div className="mb-[14px] text-center text-[12px] font-medium opacity-50">Today {messages[0]?.time}</div>

        {messages.map((msg, i) => {
          const { isMe, first, last, quoted } = describe(messages, i);
          const near = 5;
          return (
            <div
              key={msg.id}
              data-message
              className={cn("flex items-end gap-[8px]", isMe && "justify-end", last ? "mb-[9px]" : "mb-[2px]", msg.reactions?.length && "mb-[22px]")}
            >
              {!isMe && (last ? <SkinAvatar size={28} fallback={FALLBACK} /> : <span className="w-[28px] shrink-0" />)}
              <div className={cn("relative flex max-w-[72%] flex-col", isMe ? "items-end" : "items-start")}>
                {quoted && (
                  <div className={cn("-mb-[10px] max-w-full truncate rounded-[16px] px-[12px] pb-[15px] pt-[7px] text-[13px] leading-[17px]", isDarkMode ? "bg-[#1c1c1d] text-white/60" : "bg-[#f7f7f7] text-black/55")}>
                    {quoted.text || "Photo"}
                  </div>
                )}
                {msg.image && <Photo src={msg.image} className="mb-[2px] max-h-[260px] rounded-[18px]" />}
                {msg.text && (
                  <div
                    className="relative whitespace-pre-wrap break-words px-[13px] py-[8px]"
                    style={{
                      ...bubble(isMe ? meColor : themColor),
                      borderRadius: isMe
                        ? `19px ${first ? 19 : near}px ${last ? 19 : near}px 19px`
                        : `${first ? 19 : near}px 19px 19px ${last ? 19 : near}px`,
                    }}
                  >
                    {msg.text}
                  </div>
                )}
                <Reactions
                  message={msg}
                  className={cn("absolute -bottom-[17px] shadow-[0_1px_4px_rgba(0,0,0,0.16)]", isMe ? "right-[4px]" : "left-[4px]", isDarkMode ? "bg-[#303030]" : "bg-white")}
                />
              </div>
            </div>
          );
        })}

        {messages.at(-1)?.sender === "me" && messages.at(-1)?.status === "read" && !isTyping && (
          <div className="flex justify-end"><SkinAvatar size={15} fallback={FALLBACK} /></div>
        )}

        {isTyping && (
          <div className="flex items-end gap-[8px]">
            <SkinAvatar size={28} fallback={FALLBACK} />
            <div className="rounded-[19px] px-[14px] py-[13px]" style={bubble(themColor)}><TypingDots className="opacity-45" /></div>
          </div>
        )}
      </MessageList>

      <div className={cn("flex items-center gap-[13px] px-[13px] pb-[var(--safe-bottom)] pt-[8px]", surface, BLUE)}>
        <CirclePlus className="size-[24px] shrink-0" strokeWidth={2} />
        <Camera className="size-[24px] shrink-0" strokeWidth={2} />
        <ImageIcon className="size-[23px] shrink-0" strokeWidth={2} />
        <Mic className="size-[23px] shrink-0" strokeWidth={2} />
        <div className={cn("flex h-[36px] min-w-0 flex-1 items-center rounded-full pl-[12px] pr-[7px]", isDarkMode ? "bg-[#303030]" : "bg-[#f0f2f5]")}>
          <ComposerInput composer={composer} placeholder="Aa" className={cn("placeholder:text-current/45", isDarkMode ? "text-white" : "text-black")} />
          <Smile className="size-[23px] shrink-0" strokeWidth={2} />
        </div>
        <SendSlot composer={composer} button={<SendHorizontal className="size-[25px] fill-current" strokeWidth={1.5} />}>
          <ThumbsUp className="size-[24px] shrink-0 fill-current" strokeWidth={1} />
        </SendSlot>
      </div>
    </div>
  );
};
