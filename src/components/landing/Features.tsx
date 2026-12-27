import { Link2 } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { StatusBarDemo } from "./StatusBarDemo";

const ALSO = [
  "Replies", "Emoji reactions", "Photos in the chat", "Typing dots", "The keyboard", "Your own wallpaper",
  "Any bubble color", "Read receipts", "Six ready-made chats", "Saved mockups", "Drag to reorder", "Undo",
];

/** PNG sizes of the standard phone at 1x, 2x and 3x */
const SIZES = [
  { label: "1×", pixels: "370 × 724", className: "h-24" },
  { label: "2×", pixels: "740 × 1448", className: "h-36" },
  { label: "3×", pixels: "1110 × 2172", className: "h-52" },
];

export function Features() {
  return (
    <section id="features" className="page py-16 lg:py-20">
      <h2 className="display max-w-3xl text-[clamp(2.250rem,4.500vw,3.750rem)]">It&rsquo;s the small things that make it believable</h2>

      <div className="mt-12 grid gap-4 lg:grid-cols-12 lg:gap-5">
        <Tile className="lg:col-span-7" title="Down to the battery" text="Set the clock, the signal and the charge. Try it here.">
          <StatusBarDemo />
        </Tile>

        <Tile className="lg:col-span-5" title="Stuck on the wording?" text="Describe the scene and AI writes a first draft. You take it from there.">
          <div className="mt-8 grid gap-1.5 text-[0.9375rem] leading-snug">
            <p className="bubble-me ml-auto max-w-[80%] bg-primary px-4 py-2.5 text-primary-foreground">a landlord texts about a very small fire</p>
            <p className="bubble-them mr-auto mt-3 bg-secondary px-4 py-2.5">hi! quick one</p>
            <p className="bubble-them mr-auto bg-secondary px-4 py-2.5">how attached are you to the kitchen</p>
            <p className="bubble-them mr-auto bg-secondary px-4 py-2.5">emotionally</p>
          </div>
        </Tile>

        <Tile className="lg:col-span-5" title="Sharp enough for a billboard" text="Save a PNG at three sizes, or a GIF that plays the chat one message at a time.">
          <div className="mt-8 flex items-end justify-center gap-5 sm:gap-7">
            {SIZES.map(({ label, pixels, className }) => (
              <div key={label} className="grid justify-items-center gap-3">
                <span className={cn("grid aspect-[370/724] place-items-center rounded-[16%/8%] border-2 border-foreground font-display text-xl font-bold", className)}>{label}</span>
                <span className="text-xs tabular-nums text-muted-foreground">{pixels}</span>
              </div>
            ))}
          </div>
        </Tile>

        <Tile className="lg:col-span-7" title="The mockup is the link" text="Send it to someone and they get their own editable copy. There is no upload and no database, because the whole chat is packed into the address.">
          <div className="mt-8 flex items-center gap-3 overflow-hidden rounded-2xl bg-secondary px-4 py-3.5 text-[0.9375rem]">
            <Link2 className="size-5 shrink-0" />
            <span className="mask-[linear-gradient(to_right,#000_70%,transparent)] whitespace-nowrap">
              mocksocial.com/editor?s=<span className="text-muted-foreground">N4IgtgxgFg9grgFwM4gFwG0AuAnGBTAcxABoQAHGMVQ2lNtKA2OBqcs</span>
            </span>
          </div>
          <ul aria-label="Also included" className="mt-auto flex flex-wrap gap-2 pt-10">
            {ALSO.map((item, i) => (
              <li key={item} className={cn("border px-3 py-1.5 text-sm font-medium [--bubble:0.875rem]", i % 3 === 1 ? "bubble-me" : "bubble-them")}>{item}</li>
            ))}
          </ul>
        </Tile>
      </div>
    </section>
  );
}

function Tile({ title, text, className, children }: { title: string; text: string; className?: string; children: ReactNode }) {
  return (
    <article className={cn("flex min-w-0 flex-col rounded-[2rem] bg-card p-6 sm:p-8", className)}>
      <h3 className="display text-[1.750rem]">{title}</h3>
      <p className="mt-2.5 max-w-md leading-relaxed text-muted-foreground">{text}</p>
      {children}
    </article>
  );
}
