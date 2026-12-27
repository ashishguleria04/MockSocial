"use client";

import { useState } from "react";
import { Phone } from "@/components/phone/Phone";
import { PhoneScale } from "@/components/phone/PhoneScale";
import { SkinDataProvider } from "@/components/phone/skin-data";
import { Slider } from "@/components/ui/controls";
import { DEMO_STATUS_BAR, demoSkin } from "@/lib/demo";

export function StatusBarDemo() {
  const [minutes, setMinutes] = useState(19 * 60 + 4);
  const [batteryLevel, setBatteryLevel] = useState(DEMO_STATUS_BAR.batteryLevel);
  const [signalStrength, setSignalStrength] = useState(3);
  const time = `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;

  const controls = [
    { label: "Time", shown: time, value: minutes, min: 0, max: 1439, onChange: setMinutes },
    { label: "Battery", shown: `${batteryLevel}%`, value: batteryLevel, min: 0, max: 100, onChange: setBatteryLevel },
    { label: "Signal", shown: `${signalStrength} of 4`, value: signalStrength, min: 0, max: 4, onChange: setSignalStrength },
  ];

  return (
    <div className="mt-8 grid flex-1 items-end gap-8 sm:grid-cols-[1fr_auto]">
      <div className="grid gap-5 self-center">
        {controls.map(({ label, shown, ...slider }) => (
          <label key={label} className="grid gap-1">
            <span className="flex justify-between text-sm font-medium">
              {label}<span className="tabular-nums text-muted-foreground">{shown}</span>
            </span>
            <Slider aria-valuetext={shown} {...slider} />
          </label>
        ))}
      </div>
      <div className="-mb-6 h-56 overflow-hidden pt-1 [&_.shadow-phone]:shadow-none [--scale:0.76] max-sm:mx-auto sm:-mb-8 sm:[--scale:0.84]" inert>
        <PhoneScale>
          <SkinDataProvider value={{ ...demoSkin("imessage", false), statusBar: { ...DEMO_STATUS_BAR, time, batteryLevel, signalStrength } }}>
            <Phone type="chat" />
          </SkinDataProvider>
        </PhoneScale>
      </div>
    </div>
  );
}
