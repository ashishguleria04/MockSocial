import { ArrowBigUp, Delete, Globe, Mic, Smile } from "lucide-react";
import { cn } from "@/lib/utils";

const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

/** iOS keyboard. Sits below the skin and pushes it up, the way the real one does. */
export function Keyboard({ dark }: { dark: boolean }) {
  const key = cn(
    "flex h-[41px] flex-1 items-center justify-center rounded-[5px] shadow-[0_1px_0_rgba(0,0,0,0.32)]",
    dark ? "bg-[#6b6b6e]" : "bg-white",
  );
  const special = cn(key, "flex-none", dark ? "bg-[#464649]" : "bg-[#abb0ba]");

  return (
    <div
      className={cn(
        "shrink-0 select-none px-[3px] pb-[26px] font-phone",
        dark ? "bg-[#2b2b2d] text-white" : "bg-[#d1d4db] text-black",
      )}
    >
      <div className="flex h-[42px] items-center text-center text-[15px]">
        {["I", "The", "I'm"].map((word, i) => (
          <span key={word} className={cn("flex-1", i > 0 && (dark ? "border-l border-white/15" : "border-l border-black/15"))}>
            {word}
          </span>
        ))}
      </div>
      <div className="space-y-[11px] text-[21px] font-light">
        {ROWS.map((row, i) => (
          <div key={row} className={cn("flex gap-[5px]", i === 1 && "px-[5%]")}>
            {i === 2 && <span className={cn(special, "mr-[7px] w-[12%]")}><ArrowBigUp className="size-5" /></span>}
            {[...row].map((letter) => (
              <span key={letter} className={key}>{letter}</span>
            ))}
            {i === 2 && <span className={cn(special, "ml-[7px] w-[12%]")}><Delete className="size-5" strokeWidth={1.6} /></span>}
          </div>
        ))}
        <div className="flex gap-[5px] text-[15px] font-normal">
          <span className={cn(special, "w-[24%]")}>123</span>
          <span className={key}>space</span>
          <span className={cn(special, "w-[24%]")}>return</span>
        </div>
      </div>
      <div className={cn("flex justify-between px-5 pt-3", dark ? "text-white/70" : "text-black/60")}>
        <span className="flex gap-4"><Globe className="size-6" strokeWidth={1.4} /><Smile className="size-6" strokeWidth={1.4} /></span>
        <Mic className="size-6" strokeWidth={1.4} />
      </div>
    </div>
  );
}
