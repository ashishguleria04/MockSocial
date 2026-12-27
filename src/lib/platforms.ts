import type { ComponentType } from "react";
import type { MockupType, Platform } from "@/store/useChatStore";
import { Icons } from "@/components/shared/icons";

export interface PlatformInfo {
  id: Platform;
  name: string;
  types: MockupType[];
  Icon: ComponentType<{ className?: string }>;
  /** Background of the app icon tile */
  tile: string;
  /** Glyph color on the tile, white unless the brand needs otherwise */
  glyph?: string;
}

/** Every supported app, in the order the editor lists them. */
export const PLATFORMS: PlatformInfo[] = [
  { id: "whatsapp", name: "WhatsApp", types: ["chat"], Icon: Icons.WhatsApp, tile: "#25d366" },
  { id: "imessage", name: "iMessage", types: ["chat"], Icon: Icons.IMessage, tile: "#34c759" },
  { id: "instagram", name: "Instagram", types: ["chat", "post"], Icon: Icons.Instagram, tile: "linear-gradient(45deg, #fdb13c, #e1306c 50%, #8a3ac8)" },
  { id: "messenger", name: "Messenger", types: ["chat"], Icon: Icons.Messenger, tile: "#0a7cff" },
  { id: "telegram", name: "Telegram", types: ["chat"], Icon: Icons.Telegram, tile: "#2aabee" },
  { id: "signal", name: "Signal", types: ["chat"], Icon: Icons.Signal, tile: "#3a76f0" },
  { id: "discord", name: "Discord", types: ["chat"], Icon: Icons.Discord, tile: "#5865f2" },
  { id: "slack", name: "Slack", types: ["chat"], Icon: Icons.Slack, tile: "#4a154b" },
  { id: "teams", name: "Teams", types: ["chat"], Icon: Icons.Teams, tile: "#5b5fc7" },
  { id: "x", name: "X", types: ["chat", "post"], Icon: Icons.X, tile: "#0f1419" },
  { id: "snapchat", name: "Snapchat", types: ["chat"], Icon: Icons.Snapchat, tile: "#fffc00", glyph: "#111111" },
  { id: "tiktok", name: "TikTok", types: ["chat"], Icon: Icons.TikTok, tile: "#111111" },
  { id: "linkedin", name: "LinkedIn", types: ["post"], Icon: Icons.LinkedIn, tile: "#0a66c2" },
  { id: "threads", name: "Threads", types: ["post"], Icon: Icons.Threads, tile: "#101010" },
];

export const platformsFor = (type: MockupType) => PLATFORMS.filter((p) => p.types.includes(type));

/** Old share links can still say "twitter". */
export const getPlatform = (id: string): PlatformInfo | undefined =>
  PLATFORMS.find((p) => p.id === (id === "twitter" ? "x" : id));
