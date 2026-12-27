"use client";

import { useInView, useReducedMotion } from "framer-motion";
import { ArrowRight, Pencil } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useUndoable } from "@/components/editor/use-undo";
import { Phone } from "@/components/phone/Phone";
import { PhoneScale } from "@/components/phone/PhoneScale";
import { SkinDataProvider } from "@/components/phone/skin-data";
import { AppIcon } from "@/components/shared/brand";
import { Button, buttonVariants } from "@/components/ui/button";
import { DEMO_CONTACT, DEMO_MESSAGES, demoSkin } from "@/lib/demo";
import { getPlatform, platformsFor } from "@/lib/platforms";
import { clock, cn } from "@/lib/utils";
import { type Message, type Platform, useChatStore } from "@/store/useChatStore";

const APPS = platformsFor("chat");
const REPLIES = ["the cat says hi", "screenshotting this", "he's reading over my shoulder"];

export function Hero() {
  return (
    <section className="page grid grid-cols-[minmax(0,1fr)] items-center gap-x-10 gap-y-12 pb-20 pt-8 lg:min-h-[calc(100svh-4.500rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:pb-16 lg:pt-6">
      <div>
        <h1 className="display text-[clamp(3rem,6.300vw,5.750rem)]">Write one chat. See it in twelve&nbsp;apps.</h1>
        <p className="mt-6 max-w-[30rem] text-lg leading-relaxed text-muted-foreground lg:text-xl lg:leading-relaxed">
          MockSocial makes chat and post mockups that look like the real app. Type the conversation, pick the app, and
          save a sharp PNG or a GIF.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/editor" className={buttonVariants({ size: "lg" })}>
            Open the editor <ArrowRight />
          </Link>
          <a href="#platforms" className={buttonVariants({ variant: "secondary", size: "lg" })}>
            See all the apps
          </a>
        </div>
        <p className="mt-6 text-sm text-muted-foreground">Free and open source. No account needed.</p>
      </div>
      <LivePhone />
    </section>
  );
}

/** Plays the demo chat, then tours the apps, until the visitor takes over. */
function LivePhone() {
  const root = useRef<HTMLDivElement>(null);
  const inView = useInView(root);
  const reducedMotion = useReducedMotion();
  const router = useRouter();
  const undoable = useUndoable();

  const [platform, setPlatform] = useState<Platform>("whatsapp");
  const [played, setPlayed] = useState(2);
  const [taken, setTaken] = useState(false);
  const [extra, setExtra] = useState<Message[]>([]);

  const playing = !taken && !reducedMotion;
  const nextLine = playing ? DEMO_MESSAGES[played] : undefined;
  const messages = [...(playing ? DEMO_MESSAGES.slice(0, played) : DEMO_MESSAGES), ...extra];
  const awaitingReply = extra.at(-1)?.sender === "me";

  useEffect(() => {
    if (!playing || !inView) return;
    const timer = setTimeout(
      () => {
        if (nextLine) return setPlayed(played + 1);
        const index = APPS.findIndex((app) => app.id === platform);
        setPlatform(APPS[(index + 1) % APPS.length].id);
      },
      nextLine ? 1300 : 2600,
    );
    return () => clearTimeout(timer);
  }, [playing, inView, nextLine, played, platform]);

  const say = (message: Omit<Message, "id">) => {
    setTaken(true);
    setExtra((prev) => [...prev, { ...message, id: crypto.randomUUID() }]);
  };

  useEffect(() => {
    if (!awaitingReply) return;
    const timer = setTimeout(() => {
      const text = REPLIES[Math.floor(extra.length / 2) % REPLIES.length];
      say({ text, sender: "them", time: clock(), status: "read" });
    }, 1600);
    return () => clearTimeout(timer);
  }, [awaitingReply, extra.length]);

  const openInEditor = () => {
    undoable("Your last mockup was replaced", () =>
      useChatStore.getState().importState({
        mockupType: "chat",
        platform,
        contact: DEMO_CONTACT,
        // The whole chat, even if the demo is still playing it
        messages: [...DEMO_MESSAGES, ...extra],
      }),
    );
    router.push("/editor");
  };

  return (
    <div ref={root} className="relative [--scale:0.74] sm:[--scale:0.9] lg:[--scale:min(0.95,calc((100svh-8rem)/724px))]">
      <div className="bubble-me absolute inset-x-0 inset-y-6 bg-primary [--bubble:3rem] sm:[--bubble:5rem]" />
      <div className="relative flex flex-col items-center gap-5 pb-12 sm:flex-row sm:justify-center sm:gap-8 sm:pb-0 lg:gap-10">
        <div className="contents sm:grid sm:gap-4">
          <div
            role="group"
            aria-label="Pick an app"
            className="no-scrollbar order-last flex max-w-full gap-2 overflow-x-auto px-6 py-1.5 sm:order-none sm:grid sm:grid-cols-2 sm:gap-3 sm:rounded-[2.250rem] sm:bg-primary-foreground/12 sm:p-3.5"
          >
            {APPS.map((app) => (
              <button
                key={app.id}
                type="button"
                aria-label={app.name}
                title={app.name}
                aria-pressed={app.id === platform}
                onClick={() => {
                  setTaken(true);
                  setPlatform(app.id);
                }}
                className={cn(
                  "shrink-0 rounded-[24%] p-[3px] transition-[scale,box-shadow] duration-200 ease-out-soft hover:scale-105",
                  app.id === platform && "shadow-[0_0_0_3px_var(--primary-foreground)]",
                )}
              >
                <AppIcon platform={app} className="size-12" />
              </button>
            ))}
          </div>
          <Button
            onClick={openInEditor}
            className="order-last bg-primary-foreground text-white hover:bg-primary-foreground/85 hover:brightness-100 sm:order-none"
          >
            <Pencil /> Edit this chat
          </Button>
        </div>

        <div onPointerDown={() => setTaken(true)} onFocusCapture={() => setTaken(true)}>
          <PhoneScale className="[&_[data-message]]:animate-message-in">
            <SkinDataProvider
              value={{
                ...demoSkin(platform, false, messages),
                isTyping: awaitingReply || nextLine?.sender === "them",
                addMessage: say,
              }}
            >
              <Phone type="chat" />
            </SkinDataProvider>
          </PhoneScale>
        </div>
      </div>
      <p className="sr-only" aria-live="off">Showing {getPlatform(platform)?.name}</p>
    </div>
  );
}
