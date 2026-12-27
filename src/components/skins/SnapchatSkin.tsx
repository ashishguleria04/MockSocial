"use client";

import { Camera, ChevronLeft, Images, Mic, Phone, Rocket, SendHorizontal, Smile, Video } from "lucide-react";
import { useSkin } from "@/components/phone/skin-data";
import { StatusBar } from "@/components/phone/StatusBar";
import { cn } from "@/lib/utils";
import { ComposerInput, describe, MessageList, Photo, Reactions, SendSlot, SkinAvatar, TypingDots, useComposer } from "./kit";

export const SnapchatSkin = () => {
  const { contact, messages, isDarkMode, isTyping, theme, wallpaper } = useSkin();
  const composer = useComposer();
  const surface = isDarkMode ? "bg-[#121212]" : "bg-white";
  const chip = cn("grid shrink-0 place-items-center rounded-full", isDarkMode ? "bg-[#2a2a2a]" : "bg-[#f0f1f2]");

  return (
    <div className={cn("flex h-full flex-col font-phone", isDarkMode ? "text-white" : "text-[#16191c]", !wallpaper && surface)}>
      <div className={cn("shadow-[0_1px_4px_rgba(0,0,0,0.08)]", surface)}>
        <StatusBar />
        <div className="flex h-[52px] items-center gap-[10px] pl-[6px] pr-[14px]">
          <ChevronLeft className="-mr-[4px] size-[30px]" strokeWidth={2} />
          <SkinAvatar size={36} fallback="bg-[#fffc00] text-[#16191c]" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[17px] font-bold leading-[20px]">{contact.name}</div>
            <div className="truncate text-[12px] font-medium leading-[15px] opacity-55">{contact.status}</div>
          </div>
          <span className={cn(chip, "size-[36px]")}><Phone className="size-[17px] fill-current" strokeWidth={1} /></span>
          <span className={cn(chip, "size-[36px]")}><Video className="size-[19px] fill-current" strokeWidth={1} /></span>
        </div>
      </div>

      <MessageList text={[16, 21]} className="px-[14px] pb-[8px] pt-[12px] font-medium">
        <div className="mb-[4px] text-center text-[11px] font-bold uppercase opacity-45">Today</div>

        {messages.map((msg, i) => {
          const { isMe, first, quoted } = describe(messages, i);
          const { bubble: color, text } = theme[msg.sender];
          return (
            <div key={msg.id} data-message>
              {first && (
                <div className="mb-[3px] mt-[12px] truncate text-[12px] font-bold uppercase leading-[15px]" style={{ color }}>
                  {isMe ? "Me" : contact.name}
                </div>
              )}
              <div className="border-l-[2.5px] py-[2px] pl-[10px]" style={{ borderColor: color }}>
                {quoted && (
                  <div className={cn("mb-[4px] w-fit max-w-full truncate rounded-[8px] px-[9px] py-[4px] text-[13px] opacity-75", isDarkMode ? "bg-[#2a2a2a]" : "bg-[#f0f1f2]")}>
                    {quoted.text || "Photo"}
                  </div>
                )}
                {msg.image && <Photo src={msg.image} className="mb-[3px] max-h-[260px] max-w-[80%] rounded-[12px]" />}
                {msg.text && <div className="whitespace-pre-wrap break-words" style={{ color: text ?? undefined }}>{msg.text}</div>}
                <Reactions message={msg} className={cn("mt-[3px]", isDarkMode ? "bg-[#2a2a2a]" : "bg-[#f0f1f2]")} />
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="mt-[12px] flex items-center gap-[8px] text-[13px] font-bold" style={{ color: theme.them.bubble }}>
            <TypingDots />
            <span className="truncate">{contact.name} is typing…</span>
          </div>
        )}
      </MessageList>

      <div className={cn("flex items-center gap-[9px] px-[12px] pb-[var(--safe-bottom)] pt-[8px]", surface)}>
        <span className={cn(chip, "size-[40px]")}><Camera className="size-[22px]" strokeWidth={2} /></span>
        <div className={cn("flex h-[40px] min-w-0 flex-1 items-center rounded-full pl-[15px] pr-[11px]", isDarkMode ? "bg-[#2a2a2a]" : "bg-[#f0f1f2]")}>
          <ComposerInput composer={composer} placeholder="Send a chat" className="font-medium placeholder:text-current/50" />
          <Mic className="size-[20px] shrink-0" strokeWidth={2} />
        </div>
        <SendSlot
          composer={composer}
          button={<span className="grid size-[40px] place-items-center rounded-full bg-(--app-accent) text-(--app-on-accent)"><SendHorizontal className="size-[20px] fill-current" /></span>}
        >
          <Smile className="size-[25px] shrink-0" strokeWidth={2} />
          <Images className="size-[23px] shrink-0" strokeWidth={2} />
          <Rocket className="size-[22px] shrink-0" strokeWidth={2} />
        </SendSlot>
      </div>
    </div>
  );
};
