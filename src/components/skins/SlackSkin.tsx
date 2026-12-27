"use client";

import { AtSign, ChevronLeft, Headphones, Image as ImageIcon, Mic, Plus, SendHorizontal, Smile } from "lucide-react";
import { useSkin } from "@/components/phone/skin-data";
import { StatusBar } from "@/components/phone/StatusBar";
import { cn } from "@/lib/utils";
import { ComposerInput, describe, MessageList, Photo, SkinAvatar, useComposer } from "./kit";

const FALLBACK = "bg-[#e8912d] text-white";

export const SlackSkin = () => {
  const { contact, messages, isDarkMode, isTyping, theme, wallpaper } = useSkin();
  const composer = useComposer();
  const surface = isDarkMode ? "bg-[#1a1d21]" : "bg-white";
  const line = isDarkMode ? "border-white/12" : "border-black/12";

  return (
    <div className={cn("flex h-full flex-col font-phone", isDarkMode ? "text-[#d1d2d3]" : "text-[#1d1c1d]", !wallpaper && surface)}>
      <div className={cn("border-b", surface, line)}>
        <StatusBar />
        <div className="flex h-[50px] items-center gap-[10px] pl-[6px] pr-[16px]">
          <ChevronLeft className="-mr-[4px] size-[30px]" strokeWidth={1.7} />
          <span className="relative">
            <SkinAvatar size={32} fallback={FALLBACK} className="rounded-[7px]" />
            <span className={cn("absolute -bottom-[3px] -right-[3px] size-[12px] rounded-full border-2 bg-[#2bac76]", isDarkMode ? "border-[#1a1d21]" : "border-white")} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[16px] font-bold leading-[20px]">{contact.name}</div>
            <div className="truncate text-[12px] leading-[15px] opacity-60">{contact.status}</div>
          </div>
          <Headphones className="size-[22px]" strokeWidth={1.7} />
        </div>
      </div>

      <MessageList text={[15, 21]} className="px-[14px] pb-[8px] pt-[10px]">
        <div className={cn("mb-[2px] flex items-center gap-[10px] text-[13px] font-bold")}>
          <span className="h-px flex-1 bg-current opacity-12" /><span>Today</span><span className="h-px flex-1 bg-current opacity-12" />
        </div>

        {messages.map((msg, i) => {
          const { isMe, first, quoted } = describe(messages, i);
          return (
            <div key={msg.id} data-message className={cn("flex gap-[10px]", first ? "mt-[13px]" : "mt-[4px]")}>
              <span className="w-[36px] shrink-0">
                {first &&
                  (isMe ? (
                    <span className="grid size-[36px] place-items-center rounded-[8px] bg-[#4a154b] text-[12px] font-bold text-white">You</span>
                  ) : (
                    <SkinAvatar size={36} fallback={FALLBACK} className="rounded-[8px]" />
                  ))}
              </span>
              <div className="min-w-0 flex-1">
                {first && (
                  <div className="flex items-baseline gap-[7px]">
                    <span className="truncate font-extrabold">{isMe ? "You" : contact.name}</span>
                    <span className="shrink-0 text-[12px] opacity-60">{msg.time}</span>
                  </div>
                )}
                {quoted && (
                  <div className="my-[4px] border-l-4 border-current/20 pl-[9px] text-[14px] leading-[19px]">
                    <div className="font-bold">{quoted.sender === "me" ? "You" : contact.name}</div>
                    <div className="truncate opacity-75">{quoted.text || "Photo"}</div>
                  </div>
                )}
                {msg.text && <div className="whitespace-pre-wrap break-words" style={{ color: theme[msg.sender].text ?? undefined }}>{msg.text}</div>}
                {msg.image && <Photo src={msg.image} className="mt-[5px] max-h-[240px] rounded-[10px]" />}
                {msg.reactions?.length ? (
                  <div className="mt-[6px] flex flex-wrap gap-[5px]">
                    {msg.reactions.map((r, j) => (
                      <span
                        key={j}
                        className={cn("rounded-full border px-[8px] py-[1px] text-[12px] font-medium", isDarkMode ? "border-[#1d9bd1] bg-[#1d3a4c]" : "border-[#1264a3] bg-[#e3f1fa] text-[#1264a3]")}
                      >
                        {r.emoji} {r.count}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </MessageList>

      <div className={cn("px-[12px] pb-[var(--safe-bottom)] pt-[6px]", surface)}>
        {isTyping && <div className="truncate px-[4px] pb-[5px] text-[12px] opacity-70"><b>{contact.name}</b> is typing</div>}
        <div className={cn("rounded-[14px] border px-[12px] pb-[8px] pt-[9px]", line)}>
          <ComposerInput composer={composer} placeholder={`Message ${contact.name}`} className="w-full truncate placeholder:text-current/55" />
          <div className="mt-[9px] flex items-center gap-[17px] opacity-80">
            <span className="grid size-[25px] place-items-center rounded-full bg-current/12"><Plus className="size-[17px]" /></span>
            <span className="text-[16px] font-medium">Aa</span>
            <Smile className="size-[20px]" strokeWidth={1.7} />
            <AtSign className="size-[19px]" strokeWidth={1.7} />
            <ImageIcon className="size-[20px]" strokeWidth={1.7} />
            <Mic className="size-[20px]" strokeWidth={1.7} />
            <button
              type="button"
              aria-label="Send message"
              disabled={!composer.live}
              onClick={composer.submit}
              className={cn("ml-auto", composer.value.trim() ? "text-(--app-accent)" : "opacity-40")}
            >
              <SendHorizontal className="size-[20px] fill-current" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
