"use client";

import { createContext, useContext } from "react";
import { useShallow } from "zustand/react/shallow";
import { type SkinTheme, skinTheme } from "@/lib/theme";
import {
  type ChatState,
  type Contact,
  type Message,
  type Platform,
  type PostConfig,
  type StatusBarConfig,
  useChatStore,
} from "@/store/useChatStore";

/** Everything a skin needs to draw itself. */
export interface SkinData {
  platform: Platform;
  contact: Contact;
  messages: Message[];
  postConfig: PostConfig;
  statusBar: StatusBarConfig;
  isDarkMode: boolean;
  wallpaper: string | null;
  showKeyboard: boolean;
  isTyping: boolean;
  theme: SkinTheme;
  /** Present when the phone is live: its composer can add messages */
  addMessage?: (message: Omit<Message, "id">) => void;
}

const fromStore = (s: ChatState) => ({
  platform: s.platform,
  contact: s.contact,
  messages: s.messages,
  postConfig: s.postConfig,
  statusBar: s.statusBar,
  isDarkMode: s.isDarkMode,
  wallpaper: s.wallpaper || null,
  showKeyboard: s.showKeyboard,
  isTyping: s.isTyping,
  customTheme: s.customTheme,
  addMessage: s.addMessage,
});

const SkinContext = createContext<SkinData | null>(null);

/** Wrap a phone in this to draw it from given data. Without it, skins read the editor's store. */
export const SkinDataProvider = SkinContext.Provider;

export function useSkin(): SkinData {
  const given = useContext(SkinContext);
  const live = useChatStore(useShallow(fromStore));
  return given ?? { ...live, theme: skinTheme(live.platform, live.isDarkMode, live.customTheme) };
}
