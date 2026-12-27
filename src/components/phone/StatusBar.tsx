"use client";

import { cn } from "@/lib/utils";
import { useSkin } from "./skin-data";

/**
 * iOS status bar with the Dynamic Island. Each skin places it at the top of its
 * own header, so it always sits on the right background.
 */
export function StatusBar({ tone, className }: { tone?: "light" | "dark"; className?: string }) {
  const { statusBar, isDarkMode } = useSkin();
  const { time, batteryLevel, showBatteryPercentage, signalStrength, wifi } = statusBar;
  const light = tone ? tone === "light" : isDarkMode;
  const low = batteryLevel <= 20;

  return (
    <div
      className={cn(
        "relative z-10 flex h-[50px] shrink-0 select-none items-center justify-between pt-1 font-phone",
        light ? "text-white" : "text-black",
        className,
      )}
    >
      <span className="w-[31%] truncate text-center text-[16px] font-semibold tracking-[-0.02em] tabular-nums">{time}</span>
      <span className="absolute left-1/2 top-[11px] h-[29px] w-[98px] -translate-x-1/2 rounded-full bg-black" />

      <span className="flex w-[31%] items-center justify-center gap-[5px]">
        <span className="flex h-[11px] items-end gap-[1.5px]">
          {[4, 6, 8.5, 11].map((height, i) => (
            <span
              key={height}
              className={cn("w-[3px] rounded-[1px] bg-current", i >= signalStrength && "opacity-30")}
              style={{ height }}
            />
          ))}
        </span>
        {wifi && (
          <svg viewBox="0 0 16 12" className="h-[11.5px] w-[15.5px] fill-current">
            <path d="M8 2.300c2.200 0 4.200.850 5.700 2.250.12.110.300.110.420 0l1.100-1.100a.31.31 0 0 0 0-.440A10.400 10.400 0 0 0 8 .1 10.400 10.400 0 0 0 .780 3.010a.31.31 0 0 0 0 .440l1.100 1.100c.120.110.300.110.420 0A8.250 8.250 0 0 1 8 2.300zm0 3.650c1.200 0 2.300.450 3.150 1.200.120.110.310.110.430 0l1.090-1.110a.31.31 0 0 0-.010-.450A6.800 6.800 0 0 0 8 3.800a6.800 6.800 0 0 0-4.660 1.790.31.31 0 0 0-.010.450l1.090 1.110c.120.110.310.110.430 0A4.650 4.650 0 0 1 8 5.950zm2.150 2.700a.31.31 0 0 1-.010.450l-1.920 1.940a.31.31 0 0 1-.440 0L5.860 9.100a.31.31 0 0 1-.010-.450 3.250 3.250 0 0 1 4.300 0z" />
          </svg>
        )}
        <span className="relative">
          <span className="relative block h-[13px] w-[25px] overflow-hidden rounded-[4px]">
            <span className="absolute inset-0 bg-current opacity-35" />
            <span
              className="absolute inset-y-0 left-0"
              style={{ width: `${batteryLevel}%`, background: low ? "#ff3b30" : "currentColor" }}
            />
            {showBatteryPercentage && (
              <span
                className={cn(
                  "absolute inset-0 grid place-items-center text-[10px] font-bold leading-none tracking-[-0.03em] tabular-nums",
                  low || !light ? "text-white" : "text-black",
                )}
              >
                {batteryLevel}
              </span>
            )}
          </span>
          <span className="absolute -right-[2.5px] top-[4.5px] h-[4px] w-[1.5px] rounded-r-full bg-current opacity-45" />
        </span>
      </span>
    </div>
  );
}
