import LZString from "lz-string";
import { describe, expect, it } from "vitest";
import { useChatStore } from "@/store/useChatStore";
import { DEFAULT_THEME } from "./theme";
import { decodeState, encodeState } from "./url-state";

const share = (changes = {}) => decodeState(encodeState({ ...useChatStore.getInitialState(), ...changes }));

describe("Share links", () => {
  it("keep which message a reply answers", () => {
    const messages = [
      { id: "a", text: "Pizza or sushi?", sender: "them", time: "10:00", status: "read" },
      { id: "b", text: "Sushi", sender: "me", time: "10:01", status: "read", replyToId: "a" },
    ];
    expect(share({ messages })?.messages).toEqual(messages);
  });

  it("keep the custom theme", () => {
    const customTheme = { ...DEFAULT_THEME, enabled: true, accentColor: "#ff00aa" };
    expect(share({ customTheme })?.customTheme).toEqual(customTheme);
  });

  it("open without a theme when theirs is missing or broken", () => {
    expect(share({ customTheme: undefined })?.customTheme).toEqual(DEFAULT_THEME);
    expect(share({ customTheme: { enabled: true, sentBubbleColor: "red" } })?.customTheme).toEqual(DEFAULT_THEME);
  });

  it("cannot change anything that is not part of the mockup", () => {
    const { mockupType, platform, contact, messages, statusBar, postConfig, isDarkMode } = useChatStore.getInitialState();
    const link = { mockupType, platform, contact, messages, statusBar, postConfig, isDarkMode, savedMockups: [], showWatermark: false };
    const opened = decodeState(LZString.compressToEncodedURIComponent(JSON.stringify(link)));
    expect(opened?.platform).toBe(platform);
    expect(opened).not.toHaveProperty("savedMockups");
    expect(opened).not.toHaveProperty("showWatermark");
  });
});
