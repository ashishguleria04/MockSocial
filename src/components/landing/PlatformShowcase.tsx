"use client";

import { useInView } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { Phone } from "@/components/phone/Phone";
import { PhoneScale } from "@/components/phone/PhoneScale";
import { SkinDataProvider } from "@/components/phone/skin-data";
import { AppIcon } from "@/components/shared/brand";
import { Segmented } from "@/components/ui/controls";
import { demoSkin } from "@/lib/demo";
import { type PlatformInfo, platformsFor } from "@/lib/platforms";
import type { MockupType } from "@/store/useChatStore";

export function PlatformShowcase() {
  const [theme, setTheme] = useState("light");

  return (
    <section id="platforms" className="page py-16 lg:py-20">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <h2 className="display text-[clamp(2.250rem,4.500vw,3.750rem)]">The same words, in every app&rsquo;s own handwriting</h2>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            These are the real mockups, not pictures of them. Pick one to start from it.
          </p>
        </div>
        <Segmented
          label="Phone appearance"
          value={theme}
          onChange={setTheme}
          options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]}
          className="w-44"
        />
      </div>

      <AppGrid type="chat" dark={theme === "dark"} />
      <h3 className="display mt-14 text-3xl">And four kinds of post</h3>
      <AppGrid type="post" dark={theme === "dark"} />
    </section>
  );
}

function AppGrid({ type, dark }: { type: MockupType; dark: boolean }) {
  return (
    <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 [&:has(>:nth-child(4):last-child)]:md:grid-cols-4">
      {platformsFor(type).map((app) => (
        <AppCard key={app.id} app={app} type={type} dark={dark} />
      ))}
    </ul>
  );
}

function AppCard({ app, type, dark }: { app: PlatformInfo; type: MockupType; dark: boolean }) {
  const ref = useRef<HTMLLIElement>(null);
  // Sixteen phones are a lot of DOM, so each one is drawn shortly before it scrolls into view
  const near = useInView(ref, { once: true, margin: "300px" });

  return (
    <li ref={ref}>
      <Link
        href={`/editor?platform=${app.id}&type=${type}`}
        aria-label={`Make a ${app.name} ${type}`}
        className="group bubble-them flex h-[17rem] flex-col items-center overflow-hidden bg-secondary transition-colors [--bubble:1.750rem] [--scale:0.4] hover:bg-border sm:h-[23rem] sm:[--scale:0.56] lg:h-[26rem] lg:[--bubble:2.250rem] lg:[--scale:0.62] dark:hover:bg-input"
      >
        <span className="flex w-full items-center gap-2.5 p-3 font-semibold sm:p-4">
          <AppIcon platform={app} className="size-8 sm:size-9" />
          {app.name}
          <ArrowUpRight className="ml-auto size-5 opacity-0 transition-opacity group-hover:opacity-60 group-focus-visible:opacity-60" />
        </span>
        {near && (
          <div inert className="pointer-events-none mt-1 transition-transform duration-500 ease-out-soft group-hover:-translate-y-2.5">
            <PhoneScale>
              <SkinDataProvider value={demoSkin(app.id, dark)}>
                <Phone type={type} />
              </SkinDataProvider>
            </PhoneScale>
          </div>
        )}
      </Link>
    </li>
  );
}
