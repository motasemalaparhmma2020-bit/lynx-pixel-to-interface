import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

/** Numbered steps in a row. `current` is the zero-based active step. */
export function Stepper(props: { steps: string[]; current: number }) {
  return (
    <ol className="flex items-start">
      {props.steps.map((label, i) => {
        const done = i < props.current;
        const active = i === props.current;
        return (
          <li key={label} className="relative flex min-w-0 flex-1 flex-col items-center gap-1.5">
            {i > 0 ? (
              <span
                className={cn("absolute end-1/2 top-4 -z-0 h-0.5 w-full", done || active ? "bg-primary" : "bg-border")}
              />
            ) : null}
            <span
              className={cn(
                "relative z-[1] flex size-8 items-center justify-center rounded-full text-sm font-bold",
                done && "bg-success text-primary-foreground",
                active && "bg-primary text-primary-foreground",
                !done && !active && "border border-border bg-card text-muted-foreground",
              )}
            >
              {done ? <Check className="size-4" strokeWidth={3} /> : <span dir="ltr">{i + 1}</span>}
            </span>
            <span
              className={cn(
                "px-0.5 text-center text-[11px] leading-tight",
                active ? "font-bold text-primary" : "text-muted-foreground",
              )}
            >
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
