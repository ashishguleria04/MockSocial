"use client";

import { useEffect, useRef } from "react";
import { useShallow } from "zustand/react/shallow";
import { Phone } from "@/components/phone/Phone";
import { phoneSize } from "@/components/phone/PhoneFrame";
import { PhoneScale } from "@/components/phone/PhoneScale";
import { clock } from "@/lib/utils";
import { useChatStore } from "@/store/useChatStore";
import { useImageDrop } from "./use-image-drop";

const MAX_SCALE = 1.2;

/** The phone, always scaled to be fully visible in whatever room is left. */
export function Stage() {
  const stage = useRef<HTMLDivElement>(null);
  const { mockupType, phoneStyle, showWatermark } = useChatStore(
    useShallow((s) => ({ mockupType: s.mockupType, phoneStyle: s.phoneStyle, showWatermark: s.showWatermark })),
  );
  const { width, height } = phoneSize(phoneStyle);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    // Set as a CSS variable, so resizing never re-renders the phone
    const fit = () => {
      const scale = Math.min(MAX_SCALE, el.clientWidth / width, el.clientHeight / height);
      el.style.setProperty("--scale", String(Math.max(0.2, scale)));
    };
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [width, height]);

  const { dropping, target } = useImageDrop((image) => {
    const { addMessage, updatePostConfig } = useChatStore.getState();
    if (mockupType === "chat") addMessage({ text: "", image, sender: "me", time: clock(), status: "read" });
    else updatePostConfig({ image });
  });

  return (
    <section
      aria-label="Preview"
      {...target}
      className="relative min-h-0 min-w-0 flex-1 p-3 sm:p-6 lg:p-8"
    >
      <div ref={stage} className="grid size-full place-items-center overflow-visible">
        <PhoneScale size={phoneStyle}>
          <div id="chat-canvas" style={{ width, height }}>
            <Phone type={mockupType} size={phoneStyle} watermark={showWatermark} />
          </div>
        </PhoneScale>
      </div>
      {dropping && (
        <div className="pointer-events-none absolute inset-3 grid place-items-center rounded-3xl border-2 border-dashed border-foreground bg-background/85 animate-overlay-in">
          <p className="display text-2xl">{mockupType === "chat" ? "Drop to send it in the chat" : "Drop to use it in the post"}</p>
        </div>
      )}
    </section>
  );
}
