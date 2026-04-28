import type { HTMLAttributes } from "react";
import { cn } from "./button";

type BadgeTone = "neutral" | "accent" | "dark" | "danger";

const toneClasses: Record<BadgeTone, string> = {
  neutral: "border-border bg-bone-deep text-muted-foreground",
  accent: "border-ochre/40 bg-ochre-light text-ochre-dark",
  dark: "border-ink bg-ink text-bone",
  danger: "border-destructive/20 bg-destructive-soft text-destructive",
};

export function Badge({
  className,
  tone = "neutral",
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-none",
        toneClasses[tone],
        className,
      )}
      {...props}
    />
  );
}
