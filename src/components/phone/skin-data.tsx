"use client";

import { createContext, useContext } from "react";
import { useShallow } from "zustand/react/shallow";
import { getPlatformColors } from "@/lib/platform-colors";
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
  meColor: string;
  themColor: string;
  /** Present when the phone is live: its composer can add messages */
  addMessage?: (message: Omit<Message, "id">) => void;
}

const fromStore = (s: ChatState): SkinData => {
  const native = getPlatformColors(s.platform, s.isDarkMode);
  return {
    platform: s.platform,
    contact: s.contact,
    messages: s.messages,
    postConfig: s.postConfig,
    statusBar: s.statusBar,
    isDarkMode: s.isDarkMode,
    wallpaper: s.wallpaper || null,
    showKeyboard: s.showKeyboard,
    isTyping: s.isTyping,
    meColor: (s.useCustomColors && s.meBubbleColor) || native.me,
    themColor: (s.useCustomColors && s.themBubbleColor) || native.them,
    addMessage: s.addMessage,
  };
};

const SkinContext = createContext<SkinData | null>(null);

/** Wrap a phone in this to draw it from given data. Without it, skins read the editor's store. */
export const SkinDataProvider = SkinContext.Provider;

export function useSkin(): SkinData {
  const given = useContext(SkinContext);
  const live = useChatStore(useShallow(fromStore));
  return given ?? live;
}
