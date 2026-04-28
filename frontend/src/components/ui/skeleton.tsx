import type { HTMLAttributes } from "react";
import { cn } from "./button";

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-bone-deep", className)}
      {...props}
    />
  );
}
