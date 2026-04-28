"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Container } from "@/components/layout";
import { ProductImage } from "@/components/product/product-image";
import { Badge, Button, EmptyState, Skeleton, cn } from "@/components/ui";
import type { ApiError, CartItem } from "@/lib/types";
import { getApiErrorMessage } from "@/lib/utils";
import { useCart } from "@/state/cart-store";

type CartPanelProps = {
  className?: string;
  closeLabel?: string;
  onClose?: () => void;
  titleId?: string;
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

function itemLimitMessage(item: CartItem) {
  return `Only ${item.product.quantity} left. Can't add more.`;
}

function CloseIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

function CartBackdrop() {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-bone" />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,oklch(11%_0.01_50_/_0.52),oklch(11%_0.01_50_/_0.34))]" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink/40 to-transparent lg:hidden" />
      <div className="absolute bottom-8 left-8 right-[560px] top-8 hidden grid-cols-3 gap-4 opacity-55 blur-[1px] lg:grid">
        {Array.from({ length: 9 }, (_, index) => (
          <div
            className="overflow-hidden rounded-md border border-bone-deep/80 bg-cream"
            key={index}
          >
            <div className="aspect-[4/5] bg-bone-deep" />
            <div className="space-y-2 p-3">
              <div className="h-3 w-2/3 rounded-sm bg-stone-light" />
              <div className="h-3 w-1/3 rounded-sm bg-stone-light" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CartPanel({
  className,
  closeLabel = "Close cart",
  onClose,
  titleId,
}: CartPanelProps) {
  const router = useRouter();
  const { cart, error, loadCart, setItem, removeItem, status } = useCart();
  const [pendingProductId, setPendingProductId] = useState<string | null>(null);
  const [itemErrors, setItemErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    void loadCart();
  }, [loadCart]);

  const itemCount = useMemo(
    () => cart.items.reduce((sum, item) => sum + item.quantity, 0),
    [cart.items],
  );
  const displayItems = useMemo(() => [...cart.items].reverse(), [cart.items]);

  const closeCart = useCallback(() => {
    if (onClose) {
      onClose();
      return;
    }

    router.back();
  }, [onClose, router]);

  const continueShopping = useCallback(() => {
    if (onClose) {
      onClose();
      return;
    }

    router.push("/");
  }, [onClose, router]);

  const mutateQuantity = useCallback(
    async (item: CartItem, nextQuantity: number) => {
      setPendingProductId(item.product.id);
      setItemErrors((current) => {
        const next = { ...current };
        delete next[item.product.id];
        return next;
      });

      try {
        if (nextQuantity <= 0) {
          await removeItem(item.product.id);
        } else {
          await setItem(item.product.id, nextQuantity);
        }

        await loadCart();
      } catch (caughtError) {
        const apiError = caughtError as ApiError;
        setItemErrors((current) => ({
          ...current,
          [item.product.id]:
            apiError.code === "STOCK_LIMIT"
              ? itemLimitMessage(item)
              : apiError.code === "UNAUTHORIZED"
                ? "We couldn't update this item. Please try again."
                : getApiErrorMessage(apiError),
        }));
        await loadCart();
      } finally {
        setPendingProductId(null);
      }
    },
    [loadCart, removeItem, setItem],
  );

  if (status === "idle" || status === "loading") {
    return (
      <div
        className={cn(
          "flex h-full min-h-0 w-full flex-col overflow-hidden border-border bg-surface shadow-[0_14px_42px_oklch(11%_0.01_50_/_0.22)]",
          className,
        )}
      >
        <div className="shrink-0 border-b border-border bg-surface-raised px-4 py-4 sm:px-5">
          <div className="flex items-center justify-between gap-4">
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-10 w-10 rounded-md" />
          </div>
          <Skeleton className="mt-3 h-4 w-48" />
        </div>
        <div className="grid flex-1 gap-3 overflow-hidden p-4 sm:p-5">
          <Skeleton className="h-28 rounded-md" />
          <Skeleton className="h-28 rounded-md" />
          <Skeleton className="h-28 rounded-md" />
        </div>
        <div className="shrink-0 border-t border-border bg-surface-raised p-4 sm:p-5">
          <Skeleton className="h-11 rounded-md" />
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex h-full min-h-0 w-full flex-col overflow-hidden border-border bg-surface shadow-[0_14px_42px_oklch(11%_0.01_50_/_0.22)]",
        className,
      )}
    >
      <header className="shrink-0 border-b border-border bg-surface-raised px-4 py-4 sm:px-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2
                className="font-display text-4xl font-extrabold leading-none text-foreground"
                id={titleId}
              >
                Cart
              </h2>
              <Badge tone="dark" className="rounded-md">
                {itemCount} {itemCount === 1 ? "pc" : "pcs"}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {itemCount > 0 ? "Review your bag before checkout." : "Nothing in here yet."}
            </p>
          </div>
          <button
            aria-label={closeLabel}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-border bg-surface text-muted-foreground transition hover:border-stone hover:bg-bone-deep hover:text-foreground"
            onClick={closeCart}
            type="button"
          >
            <CloseIcon />
          </button>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5">
        {error ? (
          <p className="mb-4 rounded-md border border-destructive/20 bg-destructive-soft px-3 py-2 text-sm font-semibold text-destructive">
            {getApiErrorMessage(error)}
          </p>
        ) : null}

        {cart.items.length === 0 ? (
          <EmptyState
            action={<Button onClick={continueShopping}>Browse catalogue</Button>}
            description="Start with a tee from the catalogue and it will show up here."
            title="Nothing in here yet."
          />
        ) : (
          <div className="space-y-3">
            {displayItems.map((item) => {
              const pending = pendingProductId === item.product.id;
              const isAtLimit =
                item.product.quantity > 0 && item.quantity >= item.product.quantity;

              return (
                <article
                  className="rounded-md border border-border bg-surface-raised p-3 shadow-[var(--shadow-card)]"
                  key={item.product.id}
                >
                  <div className="grid grid-cols-[76px_1fr] gap-3">
                    <Link
                      className="aspect-square overflow-hidden rounded-md border border-border bg-bone"
                      href={`/products/${item.product.id}?from=${encodeURIComponent("/cart")}`}
                      onClick={onClose}
                    >
                      <ProductImage
                        className="h-full rounded-none border-0"
                        product={item.product}
                        variant="image"
                      />
                    </Link>

                    <div className="min-w-0">
                      <div className="flex min-w-0 items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            className="block truncate text-sm font-semibold leading-5 text-foreground transition hover:text-ochre-dark"
                            href={`/products/${item.product.id}?from=${encodeURIComponent("/cart")}`}
                            onClick={onClose}
                          >
                            {item.product.name}
                          </Link>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {item.product.colour} / {item.product.type} / {item.product.gender}
                          </p>
                        </div>
                        <p className="shrink-0 text-sm font-semibold text-foreground">
                          {formatPrice(item.subtotal)}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="inline-grid h-9 grid-cols-[38px_44px_38px] overflow-hidden rounded-md border border-border bg-cream">
                          <button
                            aria-label={`Decrease ${item.product.name} quantity`}
                            className="grid place-items-center bg-bone-deep text-base font-semibold text-muted-foreground transition hover:bg-ochre-light hover:text-foreground disabled:opacity-50"
                            disabled={pending}
                            onClick={() => mutateQuantity(item, item.quantity - 1)}
                            type="button"
                          >
                            -
                          </button>
                          <span className="grid place-items-center text-sm font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            aria-label={`Increase ${item.product.name} quantity`}
                            className="grid place-items-center bg-bone-deep text-base font-semibold text-muted-foreground transition hover:bg-ochre-light hover:text-foreground disabled:opacity-50"
                            disabled={pending}
                            onClick={() => mutateQuantity(item, item.quantity + 1)}
                            type="button"
                          >
                            +
                          </button>
                        </div>
                        <button
                          className="text-xs font-semibold text-muted-foreground transition hover:text-destructive disabled:opacity-50"
                          disabled={pending}
                          onClick={() => mutateQuantity(item, 0)}
                          type="button"
                        >
                          Remove
                        </button>
                      </div>

                      {isAtLimit ? (
                        <p className="mt-2 text-xs font-semibold text-ochre-dark">
                          Only {item.product.quantity} left.
                        </p>
                      ) : null}
                      {itemErrors[item.product.id] ? (
                        <p className="mt-2 rounded-md border border-destructive/20 bg-destructive-soft px-3 py-2 text-xs font-semibold text-destructive">
                          {itemErrors[item.product.id]}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <footer className="shrink-0 border-t border-border bg-surface-raised px-4 py-4 shadow-[0_-4px_16px_oklch(11%_0.01_50_/_0.08)] sm:px-5">
        <div className="mb-3 flex items-end justify-between gap-4">
          <span className="text-sm font-semibold text-muted-foreground">Total</span>
          <span className="text-2xl font-semibold leading-none text-foreground">
            {formatPrice(cart.total)}
          </span>
        </div>
        <Button className="w-full" onClick={continueShopping} variant="secondary">
          Continue shopping
        </Button>
      </footer>
    </div>
  );
}

export function CartPage() {
  return (
    <section className="relative min-h-[calc(100dvh-4.25rem)] overflow-hidden">
      <CartBackdrop />
      <Container className="relative z-10 flex min-h-[calc(100dvh-4.25rem)] items-end px-0 sm:px-6 lg:items-stretch lg:justify-start lg:py-8">
        <CartPanel
          className="max-h-[calc(100dvh-6rem)] rounded-t-lg border sm:mx-auto sm:max-w-xl lg:mx-0 lg:h-[calc(100dvh-8rem)] lg:max-h-none lg:w-[460px] lg:rounded-lg"
          closeLabel="Go back"
        />
      </Container>
    </section>
  );
}
