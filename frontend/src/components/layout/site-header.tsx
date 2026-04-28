"use client";

import type { FormEvent, KeyboardEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { AUTH_NAVIGATION, MAIN_NAVIGATION } from "@/lib/constants";
import { Badge } from "@/components/ui";
import { useAuth } from "@/state/auth-store";
import { useCart } from "@/state/cart-store";
import { useCartDrawer } from "@/state/cart-drawer-store";
import { BrandMark } from "./brand-mark";
import { Container } from "./container";

function CartIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M6.5 7.5h12l-1.2 8.3a2 2 0 0 1-2 1.7H9.1a2 2 0 0 1-2-1.7L5.8 4.7H3.5" />
      <path d="M9 20h.01M16 20h.01" strokeLinecap="round" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4 text-stone"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" strokeLinecap="round" />
    </svg>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, logout, user } = useAuth();
  const { count } = useCart();
  const { openCartDrawer } = useCartDrawer();
  const isCatalogue = pathname === "/";
  const isDashboard = pathname === "/dashboard";

  async function handleLogout() {
    await logout();
  }

  function applySearch(rawSearch: string) {
    const params = new URLSearchParams(searchParams.toString());
    const nextSearch = rawSearch.trim();

    if (nextSearch) {
      params.set("search", nextSearch);
    } else {
      params.delete("search");
    }

    params.delete("page");
    router.replace(params.toString() ? `/?${params.toString()}` : "/", { scroll: false });
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    applySearch(String(formData.get("search") ?? ""));
  }

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") {
      return;
    }

    event.preventDefault();
    applySearch(event.currentTarget.value);
  }

  if (isDashboard) {
    return (
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <Container className="flex min-h-14 items-center justify-between gap-3 py-2">
          <div className="flex min-w-0 items-center gap-4">
            <BrandMark />
            <span className="hidden rounded-full border border-ochre/35 bg-ochre-light px-3 py-1 text-xs font-bold uppercase tracking-[0.08em] text-ochre-dark sm:inline-flex">
              Dashboard
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              className="hidden text-sm font-semibold text-foreground transition hover:text-ochre-dark sm:inline"
              href="/"
            >
              View catalogue
            </Link>
            <div className="grid h-9 w-9 place-items-center rounded-full bg-ink text-sm font-bold text-ochre">
              {user?.name?.charAt(0).toUpperCase() ?? "R"}
            </div>
            <span className="hidden max-w-32 truncate text-sm font-semibold text-foreground sm:inline">
              {user?.name}
            </span>
          </div>
        </Container>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-background/95 backdrop-blur">
      <Container className="flex min-h-14 items-center gap-3 py-2">
        <BrandMark />

        {isCatalogue ? (
          <form className="min-w-0 flex-1 sm:max-w-xl" onSubmit={handleSearchSubmit}>
            <label className="flex h-10 items-center gap-2 rounded-md border border-border bg-cream px-3 text-sm text-muted-foreground shadow-inner shadow-ink/5 focus-within:border-stone">
              <SearchIcon />
              <input
                className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-stone"
                defaultValue={searchParams.get("search") ?? ""}
                key={searchParams.get("search") ?? ""}
                name="search"
                onKeyDown={handleSearchKeyDown}
                placeholder="Search t-shirts, types, colours..."
              />
              <button className="search-button-container sr-only" type="submit">
                Search
              </button>
            </label>
          </form>
        ) : (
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
        )}

        <div className="ml-auto flex min-w-0 items-center justify-end gap-2">
          {isAuthenticated ? (
            <div className="hidden items-center gap-2 sm:flex">
              <span className="max-w-32 truncate text-sm font-medium text-muted-foreground">
                {user?.name}
              </span>
              <button
                className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-ochre-light hover:text-foreground"
                onClick={handleLogout}
                type="button"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-1 sm:flex sm:gap-2">
              {AUTH_NAVIGATION.map((item) => (
                <Link
                  className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-ochre-light hover:text-foreground"
                  href={item.href}
                  key={item.href}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          )}
          <button
            aria-label="Open cart"
            aria-haspopup="dialog"
            className="relative inline-grid h-10 w-10 place-items-center rounded-md border border-border bg-surface text-foreground transition hover:border-stone hover:bg-bone-deep"
            onClick={openCartDrawer}
            type="button"
          >
            <CartIcon />
            <Badge tone="accent" className="absolute -right-2 -top-2 px-1.5 py-0.5">
              {count}
            </Badge>
          </button>
        </div>
      </Container>
    </header>
  );
}
