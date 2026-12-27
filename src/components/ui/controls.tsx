"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface SwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  hint?: string
  disabled?: boolean
}

/** A full-width row whose whole surface toggles the switch. */
export function SwitchRow({ checked, onChange, label, hint, disabled }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="group flex min-h-11 w-full items-center justify-between gap-4 rounded-lg text-left text-sm disabled:opacity-50 lg:min-h-9"
    >
      <span className="min-w-0">
        <span className="block font-medium">{label}</span>
        {hint && <span className="block text-[0.8125rem] leading-snug text-muted-foreground">{hint}</span>}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "relative h-6 w-10 shrink-0 rounded-full transition-colors duration-200",
          checked ? "bg-foreground" : "bg-input group-hover:bg-muted-foreground/60"
        )}
      >
        <span
          className={cn(
            "absolute left-[3px] top-[3px] size-[18px] rounded-full bg-card transition-transform duration-200 ease-out-soft",
            checked && "translate-x-4"
          )}
        />
      </span>
    </button>
  )
}

interface SegmentedProps<T extends string | number> {
  value: T
  onChange: (value: T) => void
  options: { value: T; label: React.ReactNode; className?: string }[]
  label: string
  className?: string
}

/** One choice out of a few. Radio inputs underneath, so arrow keys work. */
export function Segmented<T extends string | number>({
  value,
  onChange,
  options,
  label,
  className,
}: SegmentedProps<T>) {
  const name = React.useId()
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("flex h-10 rounded-xl bg-secondary p-1 text-[0.8125rem] font-semibold lg:h-9", className)}
    >
      {options.map((option) => (
        <label
          key={option.value}
          className={cn(
            "relative flex flex-1 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-muted-foreground transition-colors hover:text-foreground has-checked:bg-card has-checked:text-foreground has-checked:shadow-[0_1px_2px_rgb(23_21_31/0.12)] has-focus-visible:outline-2 has-focus-visible:outline-ring [&_svg]:size-4",
            option.className
          )}
        >
          <input
            type="radio"
            name={name}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            className="sr-only"
          />
          {option.label}
        </label>
      ))}
    </div>
  )
}

interface SliderProps extends Omit<React.ComponentProps<"input">, "onChange" | "value" | "min" | "max"> {
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}

export function Slider({ value, min, max, onChange, className, ...props }: SliderProps) {
  return (
    <input
      type="range"
      value={value}
      min={min}
      max={max}
      onChange={(e) => onChange(Number(e.target.value))}
      className={cn("slider", className)}
      style={{ "--fill": `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties}
      {...props}
    />
  )
}
