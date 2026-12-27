"use client";

import { ArrowLeft, Image as ImageIcon, Info, Mic, SendHorizontal } from "lucide-react";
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
  Reactions,
  SendSlot,
  SkinAvatar,
  TypingDots,
  useComposer,
} from "./kit";

const FALLBACK = "bg-[#6b7b88] text-white";

export const XSkin = () => {
  const { contact, messages, isDarkMode, isTyping, meColor, themColor, wallpaper } = useSkin();
  const composer = useComposer();
  const surface = isDarkMode ? "bg-black" : "bg-white";
  const muted = isDarkMode ? "text-[#71767b]" : "text-[#536471]";
  const line = isDarkMode ? "border-[#2f3336]" : "border-[#eff3f4]";

  return (
    <div className={cn("flex h-full flex-col font-phone", isDarkMode ? "text-[#e7e9ea]" : "text-[#0f1419]", !wallpaper && surface)}>
      <div className={surface}>
        <StatusBar />
        <div className="flex h-[48px] items-center gap-[14px] px-[16px]">
          <ArrowLeft className="size-[21px] shrink-0" strokeWidth={2} />
          <SkinAvatar size={30} fallback={FALLBACK} />
          <span className="min-w-0 flex-1 truncate text-[17px] font-bold">{contact.name}</span>
          <Info className="size-[21px] shrink-0" strokeWidth={1.8} />
        </div>
      </div>

      <MessageList className="px-[15px] pb-[8px] text-[15px] leading-[20px]">
        <div className={cn("mb-[14px] flex flex-col items-center border-b pb-[16px] pt-[10px]", line)}>
          <SkinAvatar size={58} fallback={FALLBACK} />
          <div className="mt-[8px] max-w-full truncate font-bold">{contact.name}</div>
          <div className={cn("max-w-full truncate text-[14px]", muted)}>@{handle(contact.name)}</div>
        </div>

        {messages.map((msg, i) => {
          const { isMe, last, quoted } = describe(messages, i);
          return (
            <div
              key={msg.id}
              data-message
              className={cn("flex items-end gap-[8px]", isMe && "justify-end", last ? "mb-[10px]" : "mb-[3px]", msg.reactions?.length && "mb-[20px]")}
            >
              {!isMe && (last ? <SkinAvatar size={30} fallback={FALLBACK} className="mb-[19px]" /> : <span className="w-[30px] shrink-0" />)}
              <div className={cn("flex max-w-[76%] flex-col", isMe ? "items-end" : "items-start")}>
                {quoted && (
                  <div className={cn("-mb-[12px] max-w-full truncate rounded-[18px] border px-[13px] pb-[17px] pt-[7px] text-[13px] leading-[17px]", line, muted)}>
                    {quoted.text || "Photo"}
                  </div>
                )}
                {msg.image && <Photo src={msg.image} className="mb-[3px] max-h-[260px] rounded-[18px]" />}
                <div className="relative">
                  {msg.text && (
                    <div
                      className="whitespace-pre-wrap break-words rounded-[22px] px-[15px] py-[10px]"
                      style={{
                        ...bubble(isMe ? meColor : themColor),
                        borderBottomRightRadius: isMe && last ? 4 : undefined,
                        borderBottomLeftRadius: !isMe && last ? 4 : undefined,
                      }}
                    >
                      {msg.text}
                    </div>
                  )}
                  <Reactions
                    message={msg}
                    className={cn("absolute -bottom-[15px] border-2", isMe ? "left-[6px]" : "right-[6px]", isDarkMode ? "border-black bg-[#2f3336]" : "border-white bg-[#eff3f4]")}
                  />
                </div>
                {last && (
                  <div className={cn("mt-[4px] text-[12px] leading-[15px]", muted, msg.reactions?.length && "mt-[17px]")}>
                    {msg.time}
                    {isMe && i === messages.length - 1 && ` · ${{ sent: "Sent", delivered: "Delivered", read: "Seen" }[msg.status]}`}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-end gap-[8px]">
            <SkinAvatar size={30} fallback={FALLBACK} />
            <div className="rounded-[22px] rounded-bl-[4px] px-[15px] py-[14px]" style={bubble(themColor)}><TypingDots className="opacity-45" /></div>
          </div>
        )}
      </MessageList>

      <div className={cn("border-t px-[12px] pb-[var(--safe-bottom)] pt-[8px]", surface, line)}>
        <div className={cn("flex h-[40px] items-center gap-[10px] rounded-full pl-[12px] pr-[12px]", isDarkMode ? "bg-[#202327]" : "bg-[#eff3f4]")}>
          <ImageIcon className="size-[20px] shrink-0 text-[#1d9bf0]" strokeWidth={2} />
          <span className="grid h-[17px] shrink-0 place-items-center rounded-[4px] border-2 border-[#1d9bf0] px-[2px] text-[8.500px] font-extrabold text-[#1d9bf0]">GIF</span>
          <ComposerInput composer={composer} placeholder="Start a message" className={isDarkMode ? "placeholder:text-[#71767b]" : "placeholder:text-[#536471]"} />
          <SendSlot composer={composer} button={<SendHorizontal className="size-[21px] text-[#1d9bf0]" />}>
            <Mic className="size-[20px] shrink-0 text-[#1d9bf0]" />
          </SendSlot>
        </div>
      </div>
    </div>
  );
};
