import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { PhoneStyle } from "@/store/useChatStore";

/** Screen size in CSS pixels */
export const PHONE_SCREENS: Record<PhoneStyle, { width: number; height: number }> = {
  mini: { width: 310, height: 640 },
  default: { width: 340, height: 700 },
  pro: { width: 375, height: 780 },
};

/** Side buttons 3 + metal 3 + black bezel 9, on each side */
const EDGE = 15;

export const phoneSize = (style: PhoneStyle) => ({
  width: PHONE_SCREENS[style].width + EDGE * 2,
  height: PHONE_SCREENS[style].height + (EDGE - 3) * 2,
});

const SIDE_BUTTONS = [
  "left-0 top-[16%] h-[26px] rounded-l-[3px]",
  "left-0 top-[22.500%] h-[50px] rounded-l-[3px]",
  "left-0 top-[31%] h-[50px] rounded-l-[3px]",
  "right-0 top-[25%] h-[80px] rounded-r-[3px]",
];

export function PhoneFrame({ size, children }: { size: PhoneStyle; children: ReactNode }) {
  const screen = PHONE_SCREENS[size];
  return (
    <div className="relative w-max px-[3px]">
      {SIDE_BUTTONS.map((position) => (
        <span key={position} className={cn("absolute w-[4px] bg-[#4b4a50]", position)} />
      ))}
      <div className="relative rounded-[58px] bg-[linear-gradient(135deg,#77757e,#3b3a40_30%,#2b2a2f_65%,#66646d)] p-[3px]">
        <div className="rounded-[55px] bg-black p-[9px]">
          <div className="relative isolate overflow-hidden rounded-[46px] bg-black" style={screen}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
