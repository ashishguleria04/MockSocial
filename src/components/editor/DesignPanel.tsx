"use client";

import { useId } from "react";
import { Button } from "@/components/ui/button";
import { Segmented, Slider, SwitchRow } from "@/components/ui/controls";
import { Input } from "@/components/ui/input";
import { BUBBLE_RADIUS, hasBubbles, textOn } from "@/lib/platform-colors";
import { type CustomTheme, RADIUS, skinTheme } from "@/lib/theme";
import { type ExportQuality, useChatStore } from "@/store/useChatStore";
import { ImagePicker } from "./ImagePicker";
import { Field, Section } from "./Section";

export function DesignPanel() {
  const s = useChatStore();
  const id = useId();
  const isChat = s.mockupType === "chat";

  return (
    <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain">
      <Section title="Phone">
        <div className="grid gap-2">
          <Segmented
            label="Phone appearance"
            value={s.isDarkMode ? "dark" : "light"}
            onChange={(value) => {
              s.setSyncTheme(false);
              s.toggleDarkMode(value === "dark");
            }}
            options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]}
          />
          <Segmented
            label="Phone size"
            value={s.phoneStyle}
            onChange={s.setPhoneStyle}
            options={[{ value: "mini", label: "Mini" }, { value: "default", label: "Standard" }, { value: "pro", label: "Pro" }]}
          />
          <div className="mt-1">
            <SwitchRow label="Match the editor's theme" checked={s.syncTheme} onChange={s.setSyncTheme} />
            <SwitchRow label="Keyboard" checked={s.showKeyboard} onChange={s.toggleKeyboard} />
            {isChat && <SwitchRow label="Typing indicator" checked={s.isTyping} onChange={s.setIsTyping} />}
            <SwitchRow label="Watermark" hint="Shows that this is a mockup" checked={s.showWatermark} onChange={s.toggleWatermark} />
          </div>
        </div>
      </Section>

      <Section title="Status bar">
        <div className="grid gap-3">
          <Field label="Time" htmlFor={`${id}-time`}>
            <Input
              id={`${id}-time`}
              value={s.statusBar.time}
              disabled={s.liveTime}
              onChange={(e) => s.updateStatusBar({ time: e.target.value })}
            />
          </Field>
          <Field label={`Battery, ${s.statusBar.batteryLevel}%`} htmlFor={`${id}-battery`}>
            <Slider id={`${id}-battery`} min={0} max={100} value={s.statusBar.batteryLevel} onChange={(batteryLevel) => s.updateStatusBar({ batteryLevel })} />
          </Field>
          <Field label={`Signal, ${s.statusBar.signalStrength} of 4 bars`} htmlFor={`${id}-signal`}>
            <Slider id={`${id}-signal`} min={0} max={4} value={s.statusBar.signalStrength} onChange={(signalStrength) => s.updateStatusBar({ signalStrength })} />
          </Field>
          <div>
            <SwitchRow label="Use the real time" checked={s.liveTime} onChange={s.setLiveTime} />
            <SwitchRow label="Battery percentage" checked={s.statusBar.showBatteryPercentage} onChange={(showBatteryPercentage) => s.updateStatusBar({ showBatteryPercentage })} />
            <SwitchRow label="Wi-Fi" checked={s.statusBar.wifi} onChange={(wifi) => s.updateStatusBar({ wifi })} />
          </div>
        </div>
      </Section>

      {isChat && <CustomThemeSection />}

      {isChat && (
        <Section title="Wallpaper">
          <ImagePicker value={s.wallpaper} onChange={s.setWallpaper} label="wallpaper" />
        </Section>
      )}

      <Section title="PNG size">
        <Segmented
          label="PNG size"
          value={s.exportQuality}
          onChange={(quality) => s.setExportQuality(quality as ExportQuality)}
          options={[{ value: 1, label: "1×" }, { value: 2, label: "2×" }, { value: 3, label: "3×" }]}
        />
      </Section>
    </div>
  );
}

function CustomThemeSection() {
  const { platform, isDarkMode, customTheme, setCustomTheme, resetCustomTheme } = useChatStore();
  const id = useId();
  const bubbles = hasBubbles(platform);
  // What the phone shows now, so every control starts from the app's own look
  const { me, them, accent, radius } = skinTheme(platform, isDarkMode, customTheme);
  const appText = textOn(isDarkMode ? "#000000" : "#ffffff");
  const nativeRadius = BUBBLE_RADIUS[platform];
  const roundness = Math.min(radius ?? nativeRadius ?? 0, RADIUS.max);
  const color = (label: string, value: string, key: keyof CustomTheme) => (
    <ColorField label={label} value={value} onChange={(picked) => setCustomTheme({ [key]: picked })} />
  );

  return (
    <Section title="Custom theme" action={customTheme.enabled && <Button variant="ghost" size="sm" onClick={resetCustomTheme}>Reset</Button>}>
      <SwitchRow label="Use my own look" checked={customTheme.enabled} onChange={(enabled) => setCustomTheme({ enabled })} />
      {customTheme.enabled && (
        <div className="mt-2 grid gap-4">
          <div className="grid grid-cols-2 gap-2">
            {bubbles && color("Their bubble", them.bubble, "receivedBubbleColor")}
            {bubbles && color("My bubble", me.bubble, "sentBubbleColor")}
            {color("Their text", them.text ?? (bubbles ? textOn(them.bubble) : appText), "receivedTextColor")}
            {color("My text", me.text ?? (bubbles ? textOn(me.bubble) : appText), "sentTextColor")}
            {color("Accent", accent, "accentColor")}
          </div>
          {nativeRadius && (
            <Field label={`Bubble corners, ${roundness} px`} htmlFor={`${id}-radius`}>
              <Slider id={`${id}-radius`} {...RADIUS} value={roundness} onChange={(bubbleBorderRadius) => setCustomTheme({ bubbleBorderRadius })} />
            </Field>
          )}
          <Segmented
            label="Text size"
            value={customTheme.fontSize}
            onChange={(fontSize) => setCustomTheme({ fontSize })}
            options={[{ value: "sm", label: "Small" }, { value: "base", label: "Normal" }, { value: "lg", label: "Large" }]}
          />
        </div>
      )}
    </Section>
  );
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (color: string) => void }) {
  return (
    <label className="relative flex h-11 cursor-pointer items-center gap-2.5 rounded-[0.625rem] border border-transparent bg-muted px-2.5 text-sm font-medium transition-colors hover:border-input has-focus-visible:border-foreground">
      <span className="size-6 shrink-0 rounded-full border border-foreground/15" style={{ background: value }} />
      {label}
      <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="sr-only" />
    </label>
  );
}
