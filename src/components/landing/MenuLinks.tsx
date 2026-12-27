"use client";

import type { ReactNode } from "react";

/** A native popover: closes on Escape, on a tap outside, and after following a link. */
export function MenuLinks({ id, children }: { id: string; children: ReactNode }) {
  return (
    <nav
      id={id}
      popover="auto"
      aria-label="Menu"
      onClick={(e) => (e.target as Element).closest("a") && e.currentTarget.hidePopover()}
      className="inset-[4.500rem_0.75rem_auto] m-0 w-auto rounded-3xl bg-card p-3 text-foreground shadow-pop animate-dialog-in"
    >
      {children}
    </nav>
  );
}
