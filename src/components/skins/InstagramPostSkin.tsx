"use client";

import { Bookmark, ChevronLeft, Clapperboard, Ellipsis, Heart, House, ImageIcon, MessageCircle, Repeat2, Search, Send, SquarePlus } from "lucide-react";
import { useSkin } from "@/components/phone/skin-data";
import { StatusBar } from "@/components/phone/StatusBar";
import { cn } from "@/lib/utils";
import { handle, PostBody, Photo, SkinAvatar } from "./kit";

export const InstagramPostSkin = () => {
  const { contact, postConfig, isDarkMode } = useSkin();
  const username = handle(contact.name, "_");
  const line = isDarkMode ? "border-white/12" : "border-black/10";
  const icon = { className: "size-[25px]", strokeWidth: 1.8 };

  return (
    <div className={cn("flex h-full flex-col font-phone", isDarkMode ? "bg-black text-[#f5f5f5]" : "bg-white text-black")}>
      <div className={cn("border-b", line)}>
        <StatusBar />
        <div className="relative flex h-[46px] items-center justify-center">
          <ChevronLeft className="absolute left-[8px] size-[30px]" strokeWidth={1.8} />
          <div className="max-w-[60%] text-center leading-[17px]">
            <div className="truncate text-[12px] font-semibold opacity-55">{username}</div>
            <div className="text-[16px] font-bold">Posts</div>
          </div>
        </div>
      </div>

      <PostBody>
        <div className="flex h-[54px] shrink-0 items-center gap-[10px] px-[12px]">
          <span className="rounded-full bg-[linear-gradient(45deg,#ffd600,#ff0149_50%,#d0008f)] p-[2px]">
            <span className={cn("block rounded-full border-2", isDarkMode ? "border-black" : "border-white")}><SkinAvatar size={30} /></span>
          </span>
          <span className="min-w-0 flex-1 truncate text-[14px] font-semibold">{username}</span>
          <Ellipsis className="size-[22px]" />
        </div>

        <div className={cn("grid aspect-square w-full shrink-0 place-items-center overflow-hidden", isDarkMode ? "bg-[#1a1a1a]" : "bg-[#efefef]")}>
          {postConfig.image ? <Photo src={postConfig.image} className="size-full" /> : <ImageIcon className="size-[44px] opacity-25" strokeWidth={1.2} />}
        </div>

        <div className="flex items-center gap-[13px] px-[12px] pb-[8px] pt-[11px] text-[14px] font-semibold">
          <span className="flex items-center gap-[5px]"><Heart {...icon} />{postConfig.likes}</span>
          <span className="flex items-center gap-[5px]"><MessageCircle {...icon} className="size-[25px] -scale-x-100" />{postConfig.comments}</span>
          <span className="flex items-center gap-[5px]"><Repeat2 {...icon} />{postConfig.shares}</span>
          <Send {...icon} className="size-[23px]" />
          <Bookmark {...icon} className="ml-auto size-[25px]" />
        </div>

        <div className="px-[12px] pb-[16px] text-[14px] leading-[19px]">
          <p className="whitespace-pre-wrap break-words"><b className="font-semibold">{username}</b> {postConfig.text}</p>
          {postConfig.comments && <p className="mt-[5px] opacity-55">View all {postConfig.comments} comments</p>}
          <p className="mt-[4px] text-[12px] opacity-55">2 hours ago</p>
        </div>
      </PostBody>

      <div className={cn("flex items-center justify-between border-t px-[24px] pb-[var(--safe-bottom)] pt-[11px]", line)}>
        <House {...icon} className="size-[25px] fill-current" />
        <Search {...icon} />
        <SquarePlus {...icon} />
        <Clapperboard {...icon} />
        <SkinAvatar size={26} />
      </div>
    </div>
  );
};
