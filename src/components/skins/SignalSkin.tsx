"use client";

import { ArrowUp, Camera, Check, CheckCheck, ChevronLeft, Mic, Phone, Plus, Sticker, Video } from "lucide-react";
import { useSkin } from "@/components/phone/skin-data";
import { StatusBar } from "@/components/phone/StatusBar";
import { cn } from "@/lib/utils";
import {
  bubble,
  corners,
  ComposerInput,
  describe,
  MessageList,
  Photo,
  Quote,
  Reactions,
  SendSlot,
  SkinAvatar,
  TextWithMeta,
  TypingDots,
  useComposer,
} from "./kit";

export const SignalSkin = () => {
  const { contact, messages, isDarkMode, isTyping, theme, wallpaper } = useSkin();
  const composer = useComposer();
  const field = isDarkMode ? "bg-[#2e2e2e]" : "bg-[#f0f0f0]";
  const surface = isDarkMode ? "bg-[#121212]" : "bg-white";

  return (
    <div className={cn("flex h-full flex-col font-phone", isDarkMode ? "text-[#e9e9e9]" : "text-[#1b1b1b]", !wallpaper && surface)}>
      <div className={surface}>
        <StatusBar />
        <div className="flex h-[48px] items-center gap-[10px] pl-[6px] pr-[18px]">
          <ChevronLeft className="-mr-[6px] size-[30px]" strokeWidth={1.8} />
          <SkinAvatar size={34} fallback="bg-[#e3e3fe] text-[#3838f5]" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[17px] font-semibold leading-[20px]">{contact.name}</div>
            {contact.status && <div className="truncate text-[12px] leading-[15px] opacity-55">{contact.status}</div>}
          </div>
          <Video className="size-[25px]" strokeWidth={1.6} />
          <Phone className="ml-[10px] size-[21px]" strokeWidth={1.7} />
        </div>
      </div>

      <MessageList text={[16, 21]} className="px-[14px] pb-[8px] pt-[12px]">
        <div className="mb-[14px] text-center text-[12px] font-medium opacity-55">Today</div>

        {messages.map((msg, i) => {
          const { isMe, first, last, quoted } = describe(messages, i);
          // Runs of messages tuck into each other on the sender's side
          const near = 5;
          return (
            <div
              key={msg.id}
              data-message
              className={cn("relative w-fit max-w-[78%]", isMe && "ml-auto", last ? "mb-[9px]" : "mb-[2px]", msg.reactions?.length && "mb-[25px]")}
            >
              <div
                className="overflow-hidden px-[12px] py-[7px]"
                style={{
                  borderRadius: corners(isMe, 18, first ? 18 : near, last ? 18 : near),
                  ...bubble(theme, msg.sender),
                }}
              >
                {quoted && <Quote message={quoted} accent="currentColor" className="-mx-[5px] bg-white/18" />}
                {msg.image && <Photo src={msg.image} className="-mx-[12px] -mt-[7px] mb-[5px] max-h-[260px] w-[calc(100%+24px)] max-w-none" />}
                <TextWithMeta text={msg.text}>
                  <span className="opacity-70">{msg.time}</span>
                  {isMe && (
                    <span className={cn("grid size-[14px] place-items-center rounded-full", msg.status === "read" ? "bg-current" : "border border-current opacity-80")}>
                      {msg.status === "sent" ? (
                        <Check className="size-[9px]" strokeWidth={4} />
                      ) : (
                        <CheckCheck className="size-[10px]" strokeWidth={3.5} color={msg.status === "read" ? theme.me.bubble : "currentColor"} />
                      )}
                    </span>
                  )}
                </TextWithMeta>
              </div>
              <Reactions
                message={msg}
                className={cn("absolute -bottom-[19px] border", isMe ? "left-[8px]" : "right-[8px]", isDarkMode ? "border-[#121212] bg-[#3b3b3b]" : "border-white bg-[#e9e9e9]")}
              />
            </div>
          );
        })}

        {isTyping && (
          <div className="w-fit rounded-[18px] px-[14px] py-[13px]" style={bubble(theme, "them")}>
            <TypingDots className="opacity-50" />
          </div>
        )}
      </MessageList>

      <div className={cn("flex items-center gap-[11px] px-[13px] pb-[var(--safe-bottom)] pt-[7px]", surface)}>
        <Plus className="size-[25px] shrink-0" strokeWidth={1.7} />
        <div className={cn("flex h-[36px] min-w-0 flex-1 items-center rounded-full pl-[13px] pr-[9px]", field)}>
          <ComposerInput composer={composer} placeholder="Signal message" className="placeholder:text-current/50" />
          <Sticker className="size-[20px] shrink-0 opacity-60" strokeWidth={1.7} />
        </div>
        <SendSlot
          composer={composer}
          button={<span className="grid size-[34px] place-items-center rounded-full bg-(--app-accent) text-(--app-on-accent)"><ArrowUp className="size-[20px]" strokeWidth={2.6} /></span>}
        >
          <Camera className="size-[24px] shrink-0" strokeWidth={1.6} />
          <Mic className="size-[23px] shrink-0" strokeWidth={1.6} />
        </SendSlot>
      </div>
    </div>
  );
};
