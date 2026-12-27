import { describe, expect, it } from "vitest";
import { getAccent, getPlatformColors } from "./platform-colors";
import { DEFAULT_THEME, isValidTheme, skinTheme } from "./theme";

const pink = { ...DEFAULT_THEME, enabled: true, sentBubbleColor: "#ff00aa", bubbleBorderRadius: 6, fontSize: "lg" as const };

describe("Custom theme", () => {
  it("changes only what was picked", () => {
    const theme = skinTheme("whatsapp", true, pink);
    expect(theme.me.bubble).toBe("#ff00aa");
    expect(theme.radius).toBe(6);
    expect(theme.textScale).toBeGreaterThan(1);
    expect(theme.them.bubble).toBe(getPlatformColors("whatsapp", true).them);
    expect(theme.accent).toBe(getAccent("whatsapp", true));
  });

  it("does nothing while it is off", () => {
    expect(skinTheme("signal", false, { ...pink, enabled: false })).toEqual(skinTheme("signal", false));
  });

  it.each([
    ["a color that is not one", { sentBubbleColor: "url(https://example.com)" }],
    ["corners out of range", { bubbleBorderRadius: 400 }],
    ["an unknown text size", { fontSize: "toString" }],
    ["a missing part", { accentColor: undefined }],
  ])("refuses %s", (_, change) => {
    expect(isValidTheme(pink)).toBe(true);
    expect(isValidTheme({ ...pink, ...change })).toBe(false);
  });
});
