"use client";

import { useEffect, useRef } from "react";
import { AppIcon } from "@/components/shared/brand";
import { platformsFor } from "@/lib/platforms";
import { cn } from "@/lib/utils";
import { useChatStore } from "@/store/useChatStore";

/** Switches the app. A column of home screen icons, or a strip on small screens. */
export function AppDock() {
  const mockupType = useChatStore((s) => s.mockupType);
  const platform = useChatStore((s) => s.platform);
  const setPlatform = useChatStore((s) => s.setPlatform);
  const active = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Moves the strip itself, because scrollIntoView would also move the page
    const button = active.current;
    const strip = button?.parentElement;
    if (button && strip) strip.scrollLeft = button.offsetLeft - (strip.clientWidth - button.offsetWidth) / 2;
  }, [platform, mockupType]);

  return (
    <nav aria-label="App" className="shrink-0 border-b bg-card lg:border-b-0 lg:border-r">
      <div className="no-scrollbar relative flex gap-1 overflow-x-auto px-2 py-1.5 lg:h-full lg:w-[4.750rem] lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden lg:px-1.5 lg:py-3">
        {platformsFor(mockupType).map((app) => {
          const isActive = app.id === platform;
          return (
            <button
              key={app.id}
              ref={isActive ? active : undefined}
              type="button"
              aria-pressed={isActive}
              onClick={() => setPlatform(app.id)}
              className={cn(
                "flex w-[4.250rem] shrink-0 flex-col items-center gap-1 rounded-xl py-1.5 text-[0.6875rem] font-medium leading-tight transition-colors lg:w-auto",
                isActive ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
              )}
            >
              <AppIcon platform={app} className="size-9 lg:size-8" />
              {app.name}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
