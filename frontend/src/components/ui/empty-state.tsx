import type { ReactNode } from "react";
import Image from "next/image";
import { BRAND } from "@/lib/constants";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="grid place-items-center rounded-lg border border-dashed border-border bg-surface/70 px-6 py-12 text-center">
      <div className="mb-5 rounded-lg bg-cream p-3 shadow-[var(--shadow-card)]">
        <Image src={BRAND.iconPath} alt="" width={44} height={44} priority />
      </div>
      <h2 className="font-display text-3xl font-extrabold leading-tight text-foreground">
        {title}
      </h2>
      {description ? (
        <p className="mt-2 max-w-xs text-sm text-muted-foreground">{description}</p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
