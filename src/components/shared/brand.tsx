import type { PlatformInfo } from "@/lib/platforms";
import { cn } from "@/lib/utils";

/** Two overlapping bubbles: the received one behind, the sent one in front. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-8", className)}>
      <path
        d="M10 3h9a7 7 0 0 1 7 7v3a7 7 0 0 1-7 7H4.500A1.500 1.500 0 0 1 3 18.500V10a7 7 0 0 1 7-7z"
        className="fill-foreground"
      />
      <path
        d="M14.500 11h8.500a7 7 0 0 1 7 7v10.500a1.500 1.500 0 0 1-1.500 1.500h-14a7.500 7.500 0 0 1-7.500-7.500v-4a7.500 7.500 0 0 1 7.500-7.500z"
        className="fill-primary stroke-background"
        strokeWidth="2"
      />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="font-display text-[1.3125rem] font-bold tracking-[-0.02em]">MockSocial</span>
    </span>
  );
}

/** Platform glyph on its brand color, shaped like a home screen icon. */
export function AppIcon({ platform, className }: { platform: PlatformInfo; className?: string }) {
  const { Icon, tile, glyph = "#ffffff" } = platform;
  return (
    <span
      className={cn("grid size-10 shrink-0 place-items-center rounded-[24%] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14)]", className)}
      style={{ background: tile, color: glyph }}
    >
      <Icon className="size-[58%]" />
    </span>
  );
}
