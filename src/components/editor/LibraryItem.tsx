import { AppIcon } from "@/components/shared/brand";
import { getPlatform } from "@/lib/platforms";
import type { Platform } from "@/store/useChatStore";

/** A saved mockup or a template. */
export function LibraryItem({ platform, title, detail, onClick }: { platform: Platform; title: string; detail: string; onClick: () => void }) {
  const app = getPlatform(platform);
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-secondary/70"
    >
      {app && <AppIcon platform={app} className="size-9" />}
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold">{title}</span>
        <span className="block truncate text-[0.8125rem] text-muted-foreground">{detail}</span>
      </span>
    </button>
  );
}
