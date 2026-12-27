"use client";

import { ArrowLeft, ChevronRight, Gift, Mic, Phone, Plus, SendHorizontal, Smile, Video } from "lucide-react";
import { useSkin } from "@/components/phone/skin-data";
import { StatusBar } from "@/components/phone/StatusBar";
import { cn } from "@/lib/utils";
import { ComposerInput, describe, handle, MessageList, Photo, SendSlot, SkinAvatar, TypingDots, useComposer } from "./kit";

const FALLBACK = "bg-[#5865f2] text-white";

export const DiscordSkin = () => {
  const { contact, messages, isDarkMode, isTyping, theme, wallpaper } = useSkin();
  const composer = useComposer();
  const surface = isDarkMode ? "bg-[#1c1d22]" : "bg-white";
  const strong = isDarkMode ? "text-white" : "text-[#060607]";
  const chip = isDarkMode ? "bg-[#2b2d33]" : "bg-[#ebedef]";

  return (
    <div className={cn("flex h-full flex-col font-phone", isDarkMode ? "text-[#dbdee1]" : "text-[#2e3338]", !wallpaper && surface)}>
      <div className={cn("border-b", surface, isDarkMode ? "border-white/8" : "border-black/8")}>
        <StatusBar />
        <div className="flex h-[50px] items-center gap-[10px] px-[14px]">
          <ArrowLeft className="size-[23px]" strokeWidth={2} />
          <span className="relative">
            <SkinAvatar size={32} fallback={FALLBACK} />
            <span className={cn("absolute -bottom-[2px] -right-[2px] size-[13px] rounded-full border-[2.5px] bg-[#23a55a]", isDarkMode ? "border-[#1c1d22]" : "border-white")} />
          </span>
          <div className={cn("flex min-w-0 flex-1 items-center text-[16px] font-semibold", strong)}>
            <span className="truncate">{contact.name}</span>
            <ChevronRight className="size-[16px] shrink-0 opacity-45" strokeWidth={2.5} />
          </div>
          <span className={cn("grid size-[34px] place-items-center rounded-full", chip)}><Phone className="size-[17px] fill-current" strokeWidth={1} /></span>
          <span className={cn("grid size-[34px] place-items-center rounded-full", chip)}><Video className="size-[19px] fill-current" strokeWidth={1} /></span>
        </div>
      </div>

      <MessageList text={[15, 20]} className="px-[14px] pb-[8px] pt-[14px]">
        <SkinAvatar size={56} fallback={FALLBACK} />
        <div className={cn("mt-[8px] truncate text-[21px] font-bold leading-[26px]", strong)}>{contact.name}</div>
        <p className="mt-[2px] text-[13px] leading-[18px] opacity-75">
          This is the beginning of your direct message history with <b className="font-semibold">@{handle(contact.name)}</b>.
        </p>
        <div className="mb-[2px] mt-[14px] flex items-center gap-[8px] text-[11px] font-semibold">
          <span className="h-px flex-1 bg-current opacity-12" /><span className="opacity-60">Today</span><span className="h-px flex-1 bg-current opacity-12" />
        </div>

        {messages.map((msg, i) => {
          const { isMe, first, quoted } = describe(messages, i);
          const startsBlock = first || quoted;
          return (
            <div key={msg.id} data-message className={startsBlock ? "mt-[12px]" : "mt-[3px]"}>
              {quoted && (
                <div className="mb-[3px] ml-[19px] flex items-center gap-[6px] text-[12.500px] leading-[16px]">
                  <span className="mt-[8px] h-[10px] w-[26px] shrink-0 rounded-tl-[6px] border-l-2 border-t-2 border-current opacity-25" />
                  <span className={cn("shrink-0 font-semibold opacity-80", strong)}>@{quoted.sender === "me" ? "you" : handle(contact.name)}</span>
                  <span className="truncate opacity-65">{quoted.text || "Photo"}</span>
                </div>
              )}
              <div className="flex gap-[12px]">
                <span className="w-[38px] shrink-0">
                  {startsBlock &&
                    (isMe ? (
                      <span className="grid size-[38px] place-items-center rounded-full bg-[#eb459e] text-[13px] font-bold text-white">You</span>
                    ) : (
                      <SkinAvatar size={38} fallback={FALLBACK} />
                    ))}
                </span>
                <div className="min-w-0 flex-1">
                  {startsBlock && (
                    <div className="flex items-baseline gap-[7px]">
                      <span className={cn("truncate text-[15px] font-semibold", strong)}>{isMe ? "You" : contact.name}</span>
                      <span className="shrink-0 text-[12px] opacity-55">{msg.time}</span>
                    </div>
                  )}
                  {msg.text && <div className="whitespace-pre-wrap break-words" style={{ color: theme[msg.sender].text ?? undefined }}>{msg.text}</div>}
                  {msg.image && <Photo src={msg.image} className="mt-[4px] max-h-[240px] rounded-[8px]" />}
                  {msg.reactions?.length ? (
                    <div className="mt-[5px] flex flex-wrap gap-[4px]">
                      {msg.reactions.map((r, j) => (
                        <span key={j} className={cn("rounded-[8px] px-[7px] py-[2px] text-[13px] font-medium", chip)}>{r.emoji} {r.count}</span>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </MessageList>

      <div className={surface}>
        {isTyping && (
          <div className="flex items-center gap-[8px] px-[16px] pt-[6px] text-[12px]">
            <TypingDots className="scale-75" />
            <span className="truncate"><b>{contact.name}</b> is typing…</span>
          </div>
        )}
        <div className="flex items-center gap-[8px] px-[12px] pb-[var(--safe-bottom)] pt-[8px]">
          <span className={cn("grid size-[38px] shrink-0 place-items-center rounded-full", chip)}><Plus className="size-[21px]" /></span>
          <span className={cn("grid size-[38px] shrink-0 place-items-center rounded-full", chip)}><Gift className="size-[19px]" /></span>
          <div className={cn("flex h-[38px] min-w-0 flex-1 items-center rounded-full pl-[13px] pr-[9px]", chip)}>
            <ComposerInput composer={composer} placeholder={`Message @${handle(contact.name)}`} className="truncate text-[15px] placeholder:text-current/55" />
            <Smile className="size-[21px] shrink-0 opacity-75" />
          </div>
          <SendSlot
            composer={composer}
            button={<span className="grid size-[38px] place-items-center rounded-full bg-(--app-accent) text-(--app-on-accent)"><SendHorizontal className="size-[18px] fill-current" /></span>}
          >
            <span className={cn("grid size-[38px] shrink-0 place-items-center rounded-full", chip)}><Mic className="size-[19px]" /></span>
          </SendSlot>
        </div>
      </div>
    </div>
  );
};
