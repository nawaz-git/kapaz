import Link from "next/link";

import { MAIN_NAVIGATION } from "@/lib/constants";
import { Badge } from "@/components/ui";
import { BrandMark } from "./brand-mark";
import { Container } from "./container";

function CartIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path d="M6.5 7.5h12l-1.2 8.3a2 2 0 0 1-2 1.7H9.1a2 2 0 0 1-2-1.7L5.8 4.7H3.5" />
      <path d="M9 20h.01M16 20h.01" strokeLinecap="round" />
    </svg>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-background/95 backdrop-blur">
      <Container className="flex min-h-14 items-center gap-3 py-2">
        <BrandMark />
        <nav className="hidden flex-1 items-center gap-1 md:flex">
          {MAIN_NAVIGATION.filter((item) => item.href !== "/cart").map((item) => (
            <Link
              className="rounded-sm px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-ochre-light hover:text-foreground"
              href={item.href}
              key={item.href}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <Link
          aria-label="Open cart"
          className="relative ml-auto inline-grid h-10 w-10 place-items-center rounded-md border border-border bg-surface text-foreground transition hover:border-stone hover:bg-bone-deep"
          href="/cart"
        >
          <CartIcon />
          <Badge tone="accent" className="absolute -right-2 -top-2 px-1.5 py-0.5">
            0
          </Badge>
        </Link>
      </Container>
    </header>
  );
}
