import type { SkinData } from "@/components/phone/skin-data";
import { getPlatformColors } from "@/lib/platform-colors";
import type { Contact, Message, Platform, PostConfig, StatusBarConfig } from "@/store/useChatStore";

/* The conversation the landing page tells, in every app. */

export const DEMO_CONTACT: Contact = { name: "Nadia", status: "online", avatar: "/demo/cat.svg" };

export const DEMO_MESSAGES: Message[] = [
  { id: "d1", text: "did you feed the cat", sender: "them", time: "19:02", status: "read" },
  { id: "d2", text: "define feed", sender: "me", time: "19:03", status: "read" },
  { id: "d3", text: "😐", sender: "them", time: "19:03", status: "read" },
  { id: "d4", text: "he ordered for himself", sender: "me", time: "19:04", status: "read", reactions: [{ emoji: "😂", count: 1 }] },
  { id: "d5", text: "on MY account??", sender: "them", time: "19:04", status: "read" },
];

export const DEMO_POST: PostConfig = {
  text: "The cat has learned to order his own dinner. He tips 0%.",
  image: "/demo/dinner.svg",
  likes: "4,218",
  comments: "312",
  shares: "96",
};

export const DEMO_STATUS_BAR: StatusBarConfig = {
  time: "19:04",
  batteryLevel: 82,
  showBatteryPercentage: true,
  signalStrength: 4,
  wifi: true,
};

export const demoSkin = (platform: Platform, isDarkMode: boolean, messages = DEMO_MESSAGES): SkinData => {
  const colors = getPlatformColors(platform, isDarkMode);
  return {
    platform,
    contact: DEMO_CONTACT,
    messages,
    postConfig: DEMO_POST,
    statusBar: DEMO_STATUS_BAR,
    isDarkMode,
    wallpaper: null,
    showKeyboard: false,
    isTyping: false,
    meColor: colors.me,
    themColor: colors.them,
  };
};
