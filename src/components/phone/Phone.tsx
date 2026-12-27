"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { textOn } from "@/lib/platform-colors";
import { getPlatform } from "@/lib/platforms";
import type { MockupType, PhoneStyle, Platform } from "@/store/useChatStore";
import { Keyboard } from "./Keyboard";
import { PhoneFrame } from "./PhoneFrame";
import { useSkin } from "./skin-data";

const CHAT_SKINS: Partial<Record<Platform, ComponentType>> = {
  discord: dynamic(() => import("../skins/DiscordSkin").then((m) => m.DiscordSkin)),
  imessage: dynamic(() => import("../skins/IMessageSkin").then((m) => m.IMessageSkin)),
  instagram: dynamic(() => import("../skins/InstagramSkin").then((m) => m.InstagramSkin)),
  messenger: dynamic(() => import("../skins/MessengerSkin").then((m) => m.MessengerSkin)),
  signal: dynamic(() => import("../skins/SignalSkin").then((m) => m.SignalSkin)),
  slack: dynamic(() => import("../skins/SlackSkin").then((m) => m.SlackSkin)),
  snapchat: dynamic(() => import("../skins/SnapchatSkin").then((m) => m.SnapchatSkin)),
  teams: dynamic(() => import("../skins/TeamsSkin").then((m) => m.TeamsSkin)),
  telegram: dynamic(() => import("../skins/TelegramSkin").then((m) => m.TelegramSkin)),
  tiktok: dynamic(() => import("../skins/TikTokSkin").then((m) => m.TikTokSkin)),
  whatsapp: dynamic(() => import("../skins/WhatsAppSkin").then((m) => m.WhatsAppSkin)),
  x: dynamic(() => import("../skins/XSkin").then((m) => m.XSkin)),
};

const POST_SKINS: Partial<Record<Platform, ComponentType>> = {
  instagram: dynamic(() => import("../skins/InstagramPostSkin").then((m) => m.InstagramPostSkin)),
  linkedin: dynamic(() => import("../skins/LinkedInPostSkin").then((m) => m.LinkedInPostSkin)),
  threads: dynamic(() => import("../skins/ThreadsPostSkin").then((m) => m.ThreadsPostSkin)),
  x: dynamic(() => import("../skins/XPostSkin").then((m) => m.XPostSkin)),
};

interface PhoneProps {
  type: MockupType;
  size?: PhoneStyle;
  watermark?: boolean;
}

/** The whole device: frame, the current app's skin, keyboard and home indicator. */
export function Phone({ type, size = "default", watermark = false }: PhoneProps) {
  const { platform, isDarkMode, showKeyboard, wallpaper, theme } = useSkin();
  const id = getPlatform(platform)?.id;
  const Skin = id && (type === "post" ? POST_SKINS : CHAT_SKINS)[id];

  return (
    <PhoneFrame size={size}>
      <div
        className="flex h-full flex-col bg-cover bg-center"
        style={{
          backgroundColor: isDarkMode ? "#000" : "#fff",
          backgroundImage: wallpaper && type === "chat" ? `url("${wallpaper}")` : undefined,
          // Skins pad their bottom bar with this, so it hugs the keyboard when that is open
          ["--safe-bottom" as string]: showKeyboard ? "8px" : "28px",
          ["--app-accent" as string]: theme.accent,
          ["--app-on-accent" as string]: textOn(theme.accent),
        }}
      >
        <div key={`${type}-${platform}`} className="min-h-0 flex-1 animate-screen-in">
          <ErrorBoundary>{Skin && <Skin />}</ErrorBoundary>
        </div>
        {showKeyboard && <Keyboard dark={isDarkMode} />}
      </div>
      {watermark && <Watermark dark={isDarkMode} />}
      <span
        className="pointer-events-none absolute bottom-[8px] left-1/2 z-40 h-[5px] w-[36%] -translate-x-1/2 rounded-full"
        style={{ background: isDarkMode ? "#fff" : "#000" }}
      />
    </PhoneFrame>
  );
}

/** Marks the image as a mockup without hiding the conversation. */
function Watermark({ dark }: { dark: boolean }) {
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 size-full" opacity={dark ? 0.13 : 0.1}>
      <defs>
        <pattern id="watermark" width="210" height="150" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)">
          <text x="0" y="40" fontSize="14" fontWeight="700" fill={dark ? "#fff" : "#000"}>MockSocial</text>
          <text x="105" y="115" fontSize="14" fontWeight="700" fill={dark ? "#fff" : "#000"}>MockSocial</text>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#watermark)" />
    </svg>
  );
}
