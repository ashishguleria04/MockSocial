"use client";

import { ArrowUp, ChevronLeft, ChevronRight, Mic, Plus, Video } from "lucide-react";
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
  Tail,
  TypingDots,
  useComposer,
} from "./kit";

export const IMessageSkin = () => {
  const { contact, messages, isDarkMode, isTyping, meColor, themColor, wallpaper } = useSkin();
  const composer = useComposer();
  const lastMessage = messages.at(-1);

  return (
    <div className={cn("flex h-full flex-col font-phone", isDarkMode ? "text-white" : "text-black", !wallpaper && (isDarkMode ? "bg-black" : "bg-white"))}>
      <div className={cn("border-b", isDarkMode ? "border-white/12 bg-[#161617]" : "border-black/12 bg-[#f7f7f8]")}>
        <StatusBar />
        <div className="relative flex flex-col items-center pb-[8px] pt-[2px]">
          <ChevronLeft className="absolute left-[4px] top-[8px] size-[34px] text-[#007aff]" strokeWidth={2.1} />
          <SkinAvatar size={48} fallback="bg-[linear-gradient(#a7adbb,#868c99)] text-white" />
          <div className="mt-[4px] flex max-w-[55%] items-center text-[12px] leading-[15px]">
            <span className="truncate">{contact.name}</span>
            <ChevronRight className="-mr-[3px] size-[12px] shrink-0 opacity-35" strokeWidth={3} />
          </div>
          <Video className="absolute right-[16px] top-[11px] size-[28px] text-[#007aff]" strokeWidth={1.7} />
        </div>
      </div>

      <MessageList className="px-[16px] pb-[8px] pt-[10px] text-[17px] leading-[22px] tracking-[-0.01em]">
        <div className="mb-[8px] text-center text-[11px] leading-[14px] opacity-50">
          <div className="font-semibold">iMessage</div>
          <span className="font-semibold">Today</span> {messages[0]?.time}
        </div>

        {messages.map((msg, i) => {
          const { isMe, last, quoted } = describe(messages, i);
          const color = isMe ? meColor : themColor;
          return (
            <div
              key={msg.id}
              data-message
              className={cn("flex flex-col", isMe ? "items-end" : "items-start", last ? "mb-[8px]" : "mb-[2px]", msg.reactions?.length && "mt-[18px]")}
            >
              {quoted && (
                <div className={cn(msg.reactions?.length ? "mb-[20px]" : "mb-[3px]", "max-w-[65%] truncate rounded-[16px] border px-[12px] py-[5px] text-[14px] leading-[18px] opacity-60", isDarkMode ? "border-white/30" : "border-black/20")}>
                  {quoted.text || "Photo"}
                </div>
              )}
              {msg.image && <Photo src={msg.image} className="mb-[2px] max-h-[280px] max-w-[70%] rounded-[18px]" />}
              <div className="relative max-w-[75%]">
                {msg.text && (
                  <>
                    {last && <Tail side={msg.sender} color={color} />}
                    <div className="relative whitespace-pre-wrap break-words rounded-[18px] px-[13px] py-[7px]" style={bubble(color)}>
                      {msg.text}
                    </div>
                  </>
                )}
                <Reactions
                  message={msg}
                  className={cn("absolute -top-[19px] border-2", isMe ? "-left-[14px]" : "-right-[14px]", isDarkMode ? "border-black bg-[#3a3a3c]" : "border-white bg-[#e9e9eb]")}
                />
              </div>
            </div>
          );
        })}

        {lastMessage?.sender === "me" && !isTyping && lastMessage.status !== "sent" && (
          <div className="-mt-[5px] text-right text-[11px] font-medium leading-[14px] opacity-50">
            {lastMessage.status === "read" ? `Read ${lastMessage.time}` : "Delivered"}
          </div>
        )}

        {isTyping && (
          <div className="relative w-fit">
            <Tail side="them" color={themColor} />
            <div className="relative rounded-[18px] px-[14px] py-[14px]" style={bubble(themColor)}>
              <TypingDots className="opacity-45" />
            </div>
          </div>
        )}
      </MessageList>

      <div className={cn("flex items-center gap-[10px] px-[12px] pb-[var(--safe-bottom)] pt-[6px]", !wallpaper || isDarkMode ? "" : "bg-white/80", wallpaper && isDarkMode && "bg-black/80")}>
        <span className={cn("grid size-[34px] shrink-0 place-items-center rounded-full", isDarkMode ? "bg-[#262629] text-white/70" : "bg-[#e9e9eb] text-black/55")}>
          <Plus className="size-[20px]" strokeWidth={2.4} />
        </span>
        <div className={cn("flex h-[36px] min-w-0 flex-1 items-center rounded-full border pl-[14px] pr-[5px]", isDarkMode ? "border-white/18" : "border-black/18")}>
          <ComposerInput composer={composer} placeholder="iMessage" className="placeholder:text-current/35" />
          <SendSlot
            composer={composer}
            button={<span className="grid size-[27px] place-items-center rounded-full bg-[#007aff] text-white"><ArrowUp className="size-[17px]" strokeWidth={3} /></span>}
          >
            <Mic className="mr-[5px] size-[19px] shrink-0 opacity-45" />
          </SendSlot>
        </div>
      </div>
    </div>
  );
};
