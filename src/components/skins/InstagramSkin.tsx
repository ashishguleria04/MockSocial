"use client";

import { Camera, ChevronLeft, Heart, Image as ImageIcon, Mic, Phone, Smile, Video } from "lucide-react";
import dynamic from "next/dynamic";
import type { Theme } from "emoji-picker-react";
import { useRef, useState } from "react";
import { useSkin } from "@/components/phone/skin-data";
import { StatusBar } from "@/components/phone/StatusBar";
import { cn, readImage } from "@/lib/utils";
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

const EmojiPicker = dynamic(() => import("emoji-picker-react"), { ssr: false });

export const InstagramSkin = () => {
  const { contact, messages, isDarkMode, isTyping, meColor, themColor, wallpaper } = useSkin();
  const composer = useComposer();
  const fileInput = useRef<HTMLInputElement>(null);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const surface = isDarkMode ? "bg-black" : "bg-white";
  const lastMessage = messages.at(-1);

  return (
    <div className={cn("relative flex h-full flex-col font-phone", isDarkMode ? "text-[#f5f5f5]" : "text-black", !wallpaper && surface)}>
      <div className={cn("border-b", surface, isDarkMode ? "border-white/12" : "border-black/8")}>
        <StatusBar />
        <div className="flex h-[52px] items-center gap-[10px] pl-[6px] pr-[16px]">
          <ChevronLeft className="-mr-[4px] size-[32px]" strokeWidth={1.7} />
          <SkinAvatar size={32} />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[15px] font-semibold leading-[19px]">{contact.name}</div>
            <div className="truncate text-[12px] leading-[15px] opacity-55">{contact.status}</div>
          </div>
          <Phone className="size-[23px]" strokeWidth={1.7} />
          <Video className="ml-[10px] size-[27px]" strokeWidth={1.7} />
        </div>
      </div>

      <MessageList className="px-[13px] pb-[8px] pt-[12px] text-[15px] leading-[20px]">
        <div className="mb-[12px] text-center text-[12px] opacity-50">Today {messages[0]?.time}</div>

        {messages.map((msg, i) => {
          const { isMe, first, last, quoted } = describe(messages, i);
          const near = 5;
          return (
            <div
              key={msg.id}
              data-message
              className={cn("flex items-end gap-[8px]", isMe && "justify-end", last ? "mb-[9px]" : "mb-[2px]", msg.reactions?.length && "mb-[22px]")}
            >
              {!isMe && (last ? <SkinAvatar size={28} /> : <span className="w-[28px] shrink-0" />)}
              <div className={cn("relative flex max-w-[74%] flex-col", isMe ? "items-end" : "items-start")}>
                {quoted && (
                  <>
                    <span className="mb-[4px] text-[11px] leading-[14px] opacity-50">{isMe ? "You replied" : "Replied to you"}</span>
                    <span className={cn("mb-[4px] max-w-full truncate rounded-[18px] px-[12px] py-[6px] text-[14px] opacity-60", isDarkMode ? "bg-[#262626]" : "bg-[#efefef]")}>
                      {quoted.text || "Photo"}
                    </span>
                  </>
                )}
                {msg.image && <Photo src={msg.image} className="mb-[2px] max-h-[300px] max-w-[210px] rounded-[20px]" />}
                {msg.text && (
                  <div
                    className="whitespace-pre-wrap break-words px-[13px] py-[8px]"
                    style={{
                      ...bubble(isMe ? meColor : themColor),
                      borderRadius: isMe
                        ? `20px ${first ? 20 : near}px ${last ? 20 : near}px 20px`
                        : `${first ? 20 : near}px 20px 20px ${last ? 20 : near}px`,
                    }}
                  >
                    {msg.text}
                  </div>
                )}
                <Reactions
                  message={msg}
                  className={cn("absolute -bottom-[18px] left-[8px] border-2", isDarkMode ? "border-black bg-[#262626]" : "border-white bg-[#efefef]")}
                />
              </div>
            </div>
          );
        })}

        {lastMessage?.sender === "me" && lastMessage.status === "read" && !isTyping && (
          <div className="-mt-[4px] text-right text-[12px] opacity-50">Seen</div>
        )}

        {isTyping && (
          <div className="flex items-end gap-[8px]">
            <SkinAvatar size={28} />
            <div className="rounded-[20px] px-[14px] py-[13px]" style={bubble(themColor)}><TypingDots className="opacity-45" /></div>
          </div>
        )}
      </MessageList>

      <div className="px-[12px] pb-[var(--safe-bottom)] pt-[6px]">
        <div className={cn("flex h-[46px] items-center gap-[10px] rounded-full pl-[6px] pr-[14px]", isDarkMode ? "bg-[#262626]" : "bg-[#efefef]")}>
          <span className="grid size-[35px] shrink-0 place-items-center rounded-full bg-[#3797f0] text-white">
            <Camera className="size-[20px]" strokeWidth={2} />
          </span>
          <ComposerInput composer={composer} placeholder="Message…" className="placeholder:text-current/55" />
          <button type="button" aria-label="Pick an emoji" disabled={!composer.live} onClick={() => setEmojiOpen((open) => !open)}>
            <Smile className="size-[23px]" strokeWidth={1.7} />
          </button>
          <SendSlot composer={composer} button={<span className="text-[15px] font-semibold text-[#3797f0]">Send</span>}>
            <Mic className="size-[22px] shrink-0" strokeWidth={1.7} />
            <button type="button" aria-label="Send a photo" disabled={!composer.live} onClick={() => fileInput.current?.click()}>
              <ImageIcon className="size-[23px]" strokeWidth={1.7} />
            </button>
            <button type="button" aria-label="Send a heart" disabled={!composer.live} onClick={() => composer.send({ text: "❤️" })}>
              <Heart className="size-[23px]" strokeWidth={1.7} />
            </button>
          </SendSlot>
        </div>
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          hidden
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) composer.send({ image: await readImage(file) });
          }}
        />
      </div>

      {emojiOpen && (
        <div className="absolute inset-x-[8px] bottom-[84px] z-20 overflow-hidden rounded-[14px] shadow-pop">
          <EmojiPicker
            theme={(isDarkMode ? "dark" : "light") as Theme}
            width="100%"
            height={340}
            previewConfig={{ showPreview: false }}
            onEmojiClick={({ emoji }) => composer.setValue((value) => value + emoji)}
          />
        </div>
      )}
    </div>
  );
};
