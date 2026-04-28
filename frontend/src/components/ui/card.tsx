import type { HTMLAttributes } from "react";
import { cn } from "./button";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-surface shadow-[var(--shadow-card)]",
        className,
      )}
      {...props}
    />
  );
}

export function ProductCardShell({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <Card
      className={cn(
        "overflow-hidden transition duration-150 hover:-translate-y-0.5 hover:border-stone hover:shadow-[0_8px_24px_oklch(11%_0.01_50_/_0.1)]",
        className,
      )}
      {...props}
    />
  );
}
