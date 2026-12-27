"use client";

import { useId } from "react";
import { Button } from "@/components/ui/button";
import { Segmented, Slider, SwitchRow } from "@/components/ui/controls";
import { Input } from "@/components/ui/input";
import { getPlatformColors, hasBubbles } from "@/lib/platform-colors";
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

      {isChat && hasBubbles(s.platform) && <BubbleColors />}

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

function BubbleColors() {
  const s = useChatStore();
  const native = getPlatformColors(s.platform, s.isDarkMode);
  const me = (s.useCustomColors && s.meBubbleColor) || native.me;
  const them = (s.useCustomColors && s.themBubbleColor) || native.them;

  const pick = (colors: { me: string; them: string }) => {
    s.setUseCustomColors(true);
    s.setMeBubbleColor(colors.me);
    s.setThemBubbleColor(colors.them);
  };

  return (
    <Section
      title="Bubble colors"
      action={s.useCustomColors && <Button variant="ghost" size="sm" onClick={() => s.setUseCustomColors(false)}>Reset</Button>}
    >
      <div className="grid grid-cols-2 gap-2">
        <ColorField label="Them" value={them} onChange={(color) => pick({ me, them: color })} />
        <ColorField label="Me" value={me} onChange={(color) => pick({ me: color, them })} />
      </div>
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
