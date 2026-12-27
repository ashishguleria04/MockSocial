import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"
import { cn } from "@/lib/utils"

/**
 * `primary` is drawn as a sent message and `secondary` as a received one.
 * Icon buttons stay square so rows of tools line up.
 */
const buttonVariants = cva(
  "inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap font-semibold transition-[background-color,color,scale,filter] duration-150 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bubble-me bg-primary text-primary-foreground hover:brightness-[1.07]",
        secondary: "bubble-them bg-secondary text-secondary-foreground hover:bg-border dark:hover:bg-input",
        ghost: "rounded-[0.625rem] text-muted-foreground hover:bg-secondary hover:text-foreground",
      },
      size: {
        sm: "h-9 px-3.5 text-[0.8125rem] [--bubble:0.75rem] [&_svg]:size-4",
        md: "h-10 px-4 text-sm [--bubble:0.875rem] [&_svg]:size-4",
        lg: "h-14 px-7 text-[1.0625rem] [--bubble:1.375rem] [&_svg]:size-5",
        icon: "size-10 lg:size-9 [--bubble:0.75rem] [&_svg]:size-[1.125rem]",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  }
)

export interface ButtonProps
  extends React.ComponentProps<"button">,
    VariantProps<typeof buttonVariants> {}

function Button({ className, variant, size, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
}

export { Button, buttonVariants }
