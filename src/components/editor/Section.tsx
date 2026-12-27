import type { ReactNode } from "react";

/** A titled group in an editor panel. */
export function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="relative border-b px-4 py-5 last:border-b-0 lg:px-5">
      <div className="mb-3 flex min-h-8 items-center justify-between gap-2">
        <h2 className="font-display text-[1.0625rem] font-semibold tracking-[-0.01em]">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Field({ label, htmlFor, children }: { label: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={htmlFor} className="text-[0.8125rem] font-medium text-muted-foreground">
        {label}
      </label>
      {children}
    </div>
  );
}
