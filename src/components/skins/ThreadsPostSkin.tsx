"use client";

import { ChevronLeft, Ellipsis, Heart, House, MessageCircle, Plus, Repeat2, Search, Send, SquarePlus, UserRound } from "lucide-react";
import { useSkin } from "@/components/phone/skin-data";
import { StatusBar } from "@/components/phone/StatusBar";
import { cn } from "@/lib/utils";
import { handle, PostBody, Photo, SkinAvatar } from "./kit";

export const ThreadsPostSkin = () => {
  const { contact, postConfig, isDarkMode } = useSkin();
  const username = handle(contact.name, "_");
  const line = isDarkMode ? "border-white/12" : "border-black/12";
  const icon = { className: "size-[19px]", strokeWidth: 1.7 };

  return (
    <div className={cn("flex h-full flex-col font-phone", isDarkMode ? "bg-[#101010] text-[#f3f5f7]" : "bg-white text-black")}>
      <div className={cn("border-b", line)}>
        <StatusBar />
        <div className="relative flex h-[44px] items-center justify-center text-[16px] font-bold">
          <ChevronLeft className="absolute left-[8px] size-[28px]" strokeWidth={1.8} />
          Thread
        </div>
      </div>

      <PostBody className="px-[14px] pt-[14px] text-[15px] leading-[21px]">
        <div className="flex gap-[11px]">
          <span className="relative h-fit shrink-0">
            <SkinAvatar size={38} />
            <span className={cn("absolute -bottom-[2px] -right-[3px] grid size-[17px] place-items-center rounded-full border-2", isDarkMode ? "border-[#101010] bg-white text-black" : "border-white bg-black text-white")}>
              <Plus className="size-[10px]" strokeWidth={4} />
            </span>
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-[8px]">
              <span className="truncate font-semibold">{username}</span>
              <span className="shrink-0 opacity-45">2h</span>
              <Ellipsis className="ml-auto size-[19px] shrink-0 opacity-55" />
            </div>
            <p className="whitespace-pre-wrap break-words">{postConfig.text}</p>
            {postConfig.image && <Photo src={postConfig.image} className={cn("mt-[10px] max-h-[340px] w-full rounded-[12px] border", line)} />}
            <div className="mt-[12px] flex gap-[18px] text-[13px] opacity-75">
              <span className="flex items-center gap-[5px]"><Heart {...icon} />{postConfig.likes}</span>
              <span className="flex items-center gap-[5px]"><MessageCircle {...icon} className="size-[19px] -scale-x-100" />{postConfig.comments}</span>
              <span className="flex items-center gap-[5px]"><Repeat2 {...icon} />{postConfig.shares}</span>
              <Send {...icon} />
            </div>
          </div>
        </div>
        <div className={cn("-mx-[14px] mt-[16px] flex justify-between border-y px-[14px] py-[10px] text-[14px]", line)}>
          <span className="font-semibold">Replies</span><span className="opacity-50">View activity</span>
        </div>
      </PostBody>

      <div className={cn("mx-[14px] mb-[10px] flex h-[40px] items-center gap-[9px] rounded-full px-[9px] text-[14px]", isDarkMode ? "bg-white/8" : "bg-black/5")}>
        <SkinAvatar size={24} /><span className="truncate opacity-50">Reply to {username}…</span>
      </div>
      <div className="flex items-center justify-between px-[24px] pb-[var(--safe-bottom)] pt-[4px]">
        <House className="size-[25px] fill-current" strokeWidth={1.8} />
        {[Search, SquarePlus, Heart, UserRound].map((Icon, i) => <Icon key={i} className="size-[25px] opacity-40" strokeWidth={2} />)}
      </div>
    </div>
  );
};
