import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/lib/constants";
import { cn } from "@/components/ui";

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      className="inline-flex min-w-0 items-center gap-3 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      href="/"
      aria-label="Kapaz home"
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-cream shadow-[var(--shadow-card)]">
        <Image src={BRAND.iconPath} alt="" width={30} height={30} priority />
      </span>
      <span className={cn("min-w-0", compact && "hidden sm:block")}>
        <span className="block font-display text-2xl font-black leading-none tracking-[0.08em] text-foreground">
          {BRAND.wordmark}
        </span>
        <span className="hidden text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground sm:block">
          Cotton goods
        </span>
      </span>
    </Link>
  );
}
