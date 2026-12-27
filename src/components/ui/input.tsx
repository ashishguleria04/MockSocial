import * as React from "react"
import { cn } from "@/lib/utils"

/** 16px on touch screens, otherwise iOS zooms the page when a field gets focus. */
export const fieldClass =
  "w-full rounded-[0.625rem] border border-transparent bg-muted px-3 text-base text-foreground transition-colors placeholder:text-muted-foreground/80 hover:border-input focus-visible:border-foreground focus-visible:bg-card focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 lg:text-sm"

function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(fieldClass, "h-10 lg:h-9", className)} {...props} />
}

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(fieldClass, "field-sizing-content min-h-20 resize-none py-2.5 leading-relaxed", className)}
      {...props}
    />
  )
}

export { Input, Textarea }
