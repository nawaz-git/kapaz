import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "./button";

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean;
};

export function Input({ className, invalid = false, ...props }: InputProps) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-md border bg-cream px-3.5 text-sm text-foreground shadow-none transition duration-150 placeholder:text-stone focus:border-ochre focus:outline-none focus:ring-3 focus:ring-ochre/15 disabled:cursor-not-allowed disabled:bg-bone disabled:text-stone",
        invalid ? "border-destructive focus:border-destructive focus:ring-destructive/10" : "border-border",
        className,
      )}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
}

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="grid gap-2 text-sm font-medium text-foreground">
      <span>{label}</span>
      {children}
      {error ? (
        <span className="text-xs font-medium text-destructive">{error}</span>
      ) : hint ? (
        <span className="text-xs text-muted-foreground">{hint}</span>
      ) : null}
    </label>
  );
}
