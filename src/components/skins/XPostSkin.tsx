"use client";

import { ArrowLeft, Bookmark, Ellipsis, Heart, MessageCircle, Repeat2, Share } from "lucide-react";
import { useSkin } from "@/components/phone/skin-data";
import { StatusBar } from "@/components/phone/StatusBar";
import { cn } from "@/lib/utils";
import { handle, PostBody, Photo, SkinAvatar } from "./kit";

const FALLBACK = "bg-[#6b7b88] text-white";

export const XPostSkin = () => {
  const { contact, postConfig, statusBar, isDarkMode } = useSkin();
  const line = isDarkMode ? "border-[#2f3336]" : "border-[#eff3f4]";
  const muted = isDarkMode ? "text-[#71767b]" : "text-[#536471]";
  const icon = { className: "size-[21px]", strokeWidth: 1.7 };
  const stats = [
    [postConfig.shares, "Reposts"],
    [postConfig.likes, "Likes"],
    [postConfig.comments, "Replies"],
  ].filter(([count]) => count);

  return (
    <div className={cn("flex h-full flex-col font-phone", isDarkMode ? "bg-black text-[#e7e9ea]" : "bg-white text-[#0f1419]")}>
      <StatusBar />
      <div className="relative flex h-[44px] shrink-0 items-center justify-center text-[17px] font-bold">
        <ArrowLeft className="absolute left-[15px] size-[21px]" strokeWidth={2} />
        Post
      </div>

      <PostBody className="px-[15px] pt-[8px]">
        <div className="flex items-center gap-[10px]">
          <SkinAvatar size={42} fallback={FALLBACK} />
          <div className="min-w-0 flex-1 text-[15px] leading-[20px]">
            <div className="flex items-center gap-[4px] font-bold">
              <span className="truncate">{contact.name}</span>
              <svg viewBox="0 0 22 22" aria-label="Verified" className="size-[17px] shrink-0 fill-[#1d9bf0]">
                <path d="M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.540-.852-.972-1.438-1.246.223-.607.270-1.264.140-1.897-.131-.634-.437-1.218-.882-1.687-.470-.445-1.053-.750-1.687-.882-.633-.130-1.290-.083-1.897.140-.273-.587-.704-1.086-1.245-1.440S11.647 1.620 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.240 1.440c-.608-.223-1.267-.272-1.902-.140-.635.130-1.220.436-1.690.882-.445.470-.749 1.055-.878 1.688-.130.633-.080 1.290.144 1.896-.587.274-1.087.705-1.443 1.245-.356.540-.555 1.170-.574 1.817.020.647.218 1.276.574 1.817.356.540.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.130.634.433 1.218.877 1.688.470.443 1.054.747 1.687.878.633.132 1.290.084 1.897-.136.274.586.705 1.084 1.246 1.439.540.354 1.170.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.440c.604.239 1.266.296 1.903.164.636-.132 1.220-.447 1.680-.907.460-.460.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.540.551-1.170.569-1.816zM9.662 14.850l-3.429-3.428 1.293-1.302 2.072 2.072 4.400-4.794 1.347 1.246z" />
              </svg>
            </div>
            <div className={cn("truncate", muted)}>@{handle(contact.name)}</div>
          </div>
          <Ellipsis className={cn("size-[20px]", muted)} />
        </div>

        <p className="mt-[12px] whitespace-pre-wrap break-words text-[17px] leading-[23px]">{postConfig.text}</p>
        {postConfig.image && <Photo src={postConfig.image} className={cn("mt-[12px] max-h-[340px] w-full rounded-[16px] border", line)} />}

        <div className={cn("mt-[14px] border-b pb-[13px] text-[15px]", line, muted)}>
          {statusBar.time} · Today · <b className={isDarkMode ? "text-[#e7e9ea]" : "text-[#0f1419]"}>24K</b> Views
        </div>
        {stats.length > 0 && (
          <div className={cn("flex flex-wrap gap-x-[16px] gap-y-[4px] border-b py-[12px] text-[14px]", line, muted)}>
            {stats.map(([count, label]) => (
              <span key={label}><b className={isDarkMode ? "text-[#e7e9ea]" : "text-[#0f1419]"}>{count}</b> {label}</span>
            ))}
          </div>
        )}
        <div className={cn("flex items-center justify-between border-b px-[6px] py-[11px]", line, muted)}>
          <MessageCircle {...icon} className="size-[21px] -scale-x-100" /><Repeat2 {...icon} /><Heart {...icon} /><Bookmark {...icon} /><Share {...icon} />
        </div>
      </PostBody>

      <div className={cn("border-t px-[12px] pb-[var(--safe-bottom)] pt-[8px]", line)}>
        <div className={cn("flex h-[38px] items-center rounded-full px-[15px] text-[15px]", muted, isDarkMode ? "bg-[#202327]" : "bg-[#eff3f4]")}>Post your reply</div>
      </div>
    </div>
  );
};
