import type { Platform } from "@/store/useChatStore";

type Pair = { me: string; them: string };

/** Native bubble colors. Skins draw with these, and custom colors start from them. */
const COLORS: Partial<Record<Platform, { light: Pair; dark: Pair }>> = {
  whatsapp: { light: { me: "#d9fdd3", them: "#ffffff" }, dark: { me: "#144d37", them: "#242626" } },
  messenger: { light: { me: "#0a7cff", them: "#f0f0f0" }, dark: { me: "#0a7cff", them: "#303030" } },
  signal: { light: { me: "#2c6bed", them: "#e9e9e9" }, dark: { me: "#2c6bed", them: "#3b3b3b" } },
  telegram: { light: { me: "#e1ffc7", them: "#ffffff" }, dark: { me: "#2b5278", them: "#212123" } },
  teams: { light: { me: "#e8ebfa", them: "#ffffff" }, dark: { me: "#3d3e78", them: "#2d2d2d" } },
  imessage: { light: { me: "#007aff", them: "#e9e9eb" }, dark: { me: "#0a84ff", them: "#262629" } },
  instagram: { light: { me: "#3797f0", them: "#efefef" }, dark: { me: "#3797f0", them: "#262626" } },
  x: { light: { me: "#1d9bf0", them: "#eff3f4" }, dark: { me: "#1d9bf0", them: "#2f3336" } },
  tiktok: { light: { me: "#fe2c55", them: "#f1f1f2" }, dark: { me: "#fe2c55", them: "#2f2f2f" } },
  snapchat: { light: { me: "#f23c57", them: "#0eadff" }, dark: { me: "#f23c57", them: "#0eadff" } },
};

export const getPlatformColors = (platform: Platform, isDarkMode = false): Pair => {
  const key = platform === "twitter" ? "x" : platform;
  const pair = COLORS[key] ?? COLORS.imessage!;
  return isDarkMode ? pair.dark : pair.light;
};

/** The color of buttons and links, for light and dark */
const ACCENTS: Partial<Record<Platform, [string, string]>> = {
  whatsapp: ["#1daa61", "#1daa61"],
  messenger: ["#0a7cff", "#0a7cff"],
  signal: ["#2c6bed", "#2c6bed"],
  telegram: ["#037ee5", "#3e88f7"],
  teams: ["#5b5fc7", "#a6a7dc"],
  imessage: ["#007aff", "#007aff"],
  instagram: ["#3797f0", "#3797f0"],
  x: ["#1d9bf0", "#1d9bf0"],
  tiktok: ["#fe2c55", "#fe2c55"],
  snapchat: ["#0eadff", "#0eadff"],
  slack: ["#007a5a", "#007a5a"],
  discord: ["#5865f2", "#5865f2"],
};

export const getAccent = (platform: Platform, isDarkMode = false): string =>
  (ACCENTS[platform] ?? ACCENTS.x!)[isDarkMode ? 1 : 0];

/** How round each app's bubbles are, in px. Apps without round bubbles are left out. */
export const BUBBLE_RADIUS: Partial<Record<Platform, number>> = {
  whatsapp: 15, messenger: 19, signal: 18, telegram: 16, teams: 8, imessage: 18, instagram: 20, x: 22, tiktok: 14,
};

/** Slack and Discord have no bubbles to color. */
export const hasBubbles = (platform: Platform) => platform !== "slack" && platform !== "discord";

/** Black or white, whichever reads better on the given hex color. */
export const textOn = (hex: string): string => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.5 ? "#0c0c0d" : "#ffffff";
};
