import type { Platform, Sender } from "@/store/useChatStore";
import { getAccent, getPlatformColors } from "./platform-colors";

/** The user's own look for a mockup. Parts left at null follow the app. */
export interface CustomTheme {
  enabled: boolean;
  sentBubbleColor: string | null;
  receivedBubbleColor: string | null;
  sentTextColor: string | null;
  receivedTextColor: string | null;
  accentColor: string | null;
  /** 4 to 24 px */
  bubbleBorderRadius: number | null;
  fontSize: "sm" | "base" | "lg";
}

export const DEFAULT_THEME: CustomTheme = {
  enabled: false,
  sentBubbleColor: null,
  receivedBubbleColor: null,
  sentTextColor: null,
  receivedTextColor: null,
  accentColor: null,
  bubbleBorderRadius: null,
  fontSize: "base",
};

export const RADIUS = { min: 4, max: 24 };
const TEXT_SCALE = { sm: 0.875, base: 1, lg: 1.15 };

/** What a skin draws with: the app's own look, with the custom theme on top. */
export interface SkinTheme extends Record<Sender, { bubble: string; text: string | null; custom: boolean }> {
  accent: string;
  radius: number | null;
  textScale: number;
}

export function skinTheme(platform: Platform, isDarkMode: boolean, custom = DEFAULT_THEME): SkinTheme {
  const own = custom.enabled ? custom : DEFAULT_THEME;
  const native = getPlatformColors(platform, isDarkMode);
  // `custom` tells skins that details in their usual colors may not show up on this bubble
  const side = (bubble: string | null, text: string | null, nativeBubble: string) => ({ bubble: bubble ?? nativeBubble, text, custom: Boolean(bubble ?? text) });
  return {
    me: side(own.sentBubbleColor, own.sentTextColor, native.me),
    them: side(own.receivedBubbleColor, own.receivedTextColor, native.them),
    accent: own.accentColor ?? getAccent(platform, isDarkMode),
    radius: own.bubbleBorderRadius,
    textScale: TEXT_SCALE[own.fontSize],
  };
}

const isColor = (value: unknown) => value === null || (typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value));

/** Checks a theme that came from a link. */
export function isValidTheme(value: unknown): value is CustomTheme {
  if (typeof value !== "object" || value === null) return false;
  const t = value as Record<string, unknown>;
  const radius = t.bubbleBorderRadius;
  return (
    typeof t.enabled === "boolean" &&
    [t.sentBubbleColor, t.receivedBubbleColor, t.sentTextColor, t.receivedTextColor, t.accentColor].every(isColor) &&
    (radius === null || (typeof radius === "number" && radius >= RADIUS.min && radius <= RADIUS.max)) &&
    typeof t.fontSize === "string" &&
    Object.hasOwn(TEXT_SCALE, t.fontSize)
  );
}
