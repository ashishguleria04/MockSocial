"use client"

import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { X } from "lucide-react"

import { cn } from "@/lib/utils"

const Dialog = DialogPrimitive.Root
const DialogTrigger = DialogPrimitive.Trigger

interface DialogContentProps extends Omit<React.ComponentProps<typeof DialogPrimitive.Content>, "title"> {
  title: string
  description: React.ReactNode
}

/** Sits at the bottom of the screen on phones, where thumbs are, and centers from `sm` up. */
function DialogContent({ className, children, title, description, ...props }: DialogContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 grid items-end overflow-y-auto bg-[rgb(12_10_18/0.55)] animate-overlay-in sm:place-items-center sm:p-6">
        <DialogPrimitive.Content
          className={cn(
            "relative w-full rounded-t-3xl bg-card p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-card-foreground shadow-pop animate-dialog-in focus:outline-none sm:max-w-md sm:rounded-3xl sm:p-6",
            className
          )}
          {...props}
        >
          <DialogPrimitive.Title className="display pr-10 text-2xl">{title}</DialogPrimitive.Title>
          <DialogPrimitive.Description className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {description}
          </DialogPrimitive.Description>
          <DialogPrimitive.Close
            aria-label="Close"
            className="absolute right-4 top-4 grid size-9 place-items-center rounded-[0.625rem] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <X className="size-[1.125rem]" />
          </DialogPrimitive.Close>
          <div className="mt-5">{children}</div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Overlay>
    </DialogPrimitive.Portal>
  )
}

export { Dialog, DialogTrigger, DialogContent }
