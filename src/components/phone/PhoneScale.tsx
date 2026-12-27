import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { PhoneStyle } from "@/store/useChatStore";
import { phoneSize } from "./PhoneFrame";

/** Shrinks or grows a phone by the CSS variable --scale, taking up exactly the scaled room. */
export function PhoneScale({
  size = "default",
  className,
  children,
}: {
  size?: PhoneStyle;
  className?: string;
  children: ReactNode;
}) {
  const { width, height } = phoneSize(size);
  return (
    <div
      className={cn("shrink-0", className)}
      style={{ width: `calc(${width}px * var(--scale, 0.8))`, height: `calc(${height}px * var(--scale, 0.8))` }}
    >
      <div className="origin-top-left scale-(--scale) rounded-[58px] shadow-phone" style={{ width, height }}>
        {children}
      </div>
    </div>
  );
}
