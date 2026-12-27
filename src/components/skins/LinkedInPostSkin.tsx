"use client";

import { Bell, BriefcaseBusiness, Ellipsis, Globe, House, MessageSquareText, Repeat2, Search, Send, SquarePlus, ThumbsUp, Users } from "lucide-react";
import { useSkin } from "@/components/phone/skin-data";
import { StatusBar } from "@/components/phone/StatusBar";
import { cn } from "@/lib/utils";
import { PostBody, Photo, SkinAvatar } from "./kit";

const NAV = [
  { Icon: House, label: "Home" },
  { Icon: Users, label: "My Network" },
  { Icon: SquarePlus, label: "Post" },
  { Icon: Bell, label: "Notifications" },
  { Icon: BriefcaseBusiness, label: "Jobs" },
];

const ACTIONS = [
  { Icon: ThumbsUp, label: "Like" },
  { Icon: MessageSquareText, label: "Comment" },
  { Icon: Repeat2, label: "Repost" },
  { Icon: Send, label: "Send" },
];

const REACTIONS = [
  ["#378fe9", "👍"],
  ["#df704d", "❤️"],
  ["#6dae4f", "👏"],
];

export const LinkedInPostSkin = () => {
  const { contact, postConfig, isDarkMode } = useSkin();
  const card = isDarkMode ? "bg-[#1b1f23]" : "bg-white";
  const line = isDarkMode ? "border-white/12" : "border-black/10";
  const counts = [
    postConfig.comments && `${postConfig.comments} comments`,
    postConfig.shares && `${postConfig.shares} reposts`,
  ].filter(Boolean);

  return (
    <div className={cn("flex h-full flex-col font-phone", isDarkMode ? "bg-black text-white/90" : "bg-[#f4f2ee] text-black/90")}>
      <div className={card}>
        <StatusBar />
        <div className="flex h-[48px] items-center gap-[10px] px-[14px]">
          <SkinAvatar size={32} />
          <div className={cn("flex h-[34px] flex-1 items-center gap-[7px] rounded-[5px] px-[10px] text-[14px]", isDarkMode ? "bg-[#38434f]" : "bg-[#edf3f8]")}>
            <Search className="size-[16px] opacity-70" /><span className="opacity-65">Search</span>
          </div>
          <MessageSquareText className="size-[23px] opacity-65" strokeWidth={1.8} />
        </div>
      </div>

      <PostBody className="pt-[8px]">
        <div className={cn("border-y", card, line)}>
          <div className="flex items-start gap-[9px] px-[14px] pt-[12px]">
            <SkinAvatar size={46} />
            <div className="min-w-0 flex-1 text-[12px] leading-[16px]">
              <div className="truncate text-[14px] font-semibold leading-[19px]">{contact.name} <span className="font-normal opacity-60">· 1st</span></div>
              <div className="truncate opacity-60">Product Designer</div>
              <div className="flex items-center gap-[3px] opacity-60">2h · <Globe className="size-[12px]" /></div>
            </div>
            <Ellipsis className="size-[21px] opacity-65" />
          </div>
          <p className="whitespace-pre-wrap break-words px-[14px] pb-[11px] pt-[9px] text-[14px] leading-[20px]">{postConfig.text}</p>
          {postConfig.image && <Photo src={postConfig.image} className="max-h-[360px] w-full" />}

          <div className="flex items-center justify-between gap-3 px-[14px] py-[9px] text-[12px]">
            <span className="flex items-center gap-[5px]">
              <span className="flex -space-x-[4px]">
                {REACTIONS.map(([color, emoji]) => (
                  <span key={color} className={cn("grid size-[17px] place-items-center rounded-full border text-[8px] leading-none", isDarkMode ? "border-[#1b1f23]" : "border-white")} style={{ background: color }}>
                    {emoji}
                  </span>
                ))}
              </span>
              <span className="opacity-65">{postConfig.likes}</span>
            </span>
            <span className="truncate opacity-65">{counts.join(" · ")}</span>
          </div>

          <div className={cn("mx-[14px] flex justify-between border-t py-[6px]", line)}>
            {ACTIONS.map(({ Icon, label }) => (
              <span key={label} className="flex flex-1 flex-col items-center gap-[2px] py-[4px] text-[11px] font-semibold opacity-65">
                <Icon className="size-[20px]" strokeWidth={1.7} />{label}
              </span>
            ))}
          </div>
        </div>
      </PostBody>

      <div className={cn("flex border-t px-[4px] pb-[var(--safe-bottom)] pt-[7px]", card, line)}>
        {NAV.map(({ Icon, label }, i) => (
          <span key={label} className={cn("relative flex flex-1 flex-col items-center gap-[2px] text-[9.500px]", i > 0 && "opacity-60")}>
            {i === 0 && <span className="absolute -top-[8px] h-[2px] w-[80%] bg-current" />}
            <Icon className={cn("size-[21px]", i === 0 && "fill-current")} strokeWidth={1.7} />{label}
          </span>
        ))}
      </div>
    </div>
  );
};
