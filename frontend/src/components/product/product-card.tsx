"use client";

import Link from "next/link";
import { useCallback, useState } from "react";

import type { ApiError, Product } from "@/lib/types";
import { getApiErrorMessage } from "@/lib/utils";
import { useCart } from "@/state/cart-store";
import { Badge, Button, ProductCardShell, cn } from "@/components/ui";
import { ProductImage } from "./product-image";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    currency: "INR",
    maximumFractionDigits: 0,
    style: "currency",
  }).format(price);
}

function limitMessage(product: Product) {
  return `Only ${product.quantity} left. Can't add more.`;
}

export function ProductCard({
  product,
  returnPath,
}: {
  product: Product;
  returnPath: string;
}) {
  const { cart, loadCart, setItem } = useCart();
  const [isUpdating, setIsUpdating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const href = {
    pathname: `/products/${product.id}`,
    query: returnPath === "/" ? undefined : { from: returnPath },
  };
  const inCart = cart.items.find((item) => item.product.id === product.id)?.quantity ?? 0;
  const canAdd = product.quantity > 0 && inCart < product.quantity;
  const remainingStock = Math.max(product.quantity - inCart, 0);

  const updateQuantity = useCallback(async (nextQuantity: number) => {
    if (nextQuantity > product.quantity || product.quantity === 0) {
      setActionError(product.quantity === 0 ? "This item is sold out." : limitMessage(product));
      return;
    }

    setIsUpdating(true);
    setActionError(null);

    try {
      await setItem(product.id, nextQuantity);
      await loadCart();
    } catch (caughtError) {
      const apiError = caughtError as ApiError;
      setActionError(
        apiError.code === "STOCK_LIMIT" ? limitMessage(product) : getApiErrorMessage(apiError),
      );
      await loadCart();
    } finally {
      setIsUpdating(false);
    }
  }, [loadCart, product, setItem]);

  const handleAdd = useCallback(async () => {
    await updateQuantity(inCart + 1);
  }, [inCart, updateQuantity]);

  return (
    <ProductCardShell
      className={cn(
        "group flex h-full flex-col",
        product.quantity === 0 && "opacity-70",
        inCart > 0 && "border-ochre/70 bg-ochre-light/35 shadow-[var(--shadow-warm)]",
      )}
    >
      <Link className="relative block" href={href} aria-label={`View ${product.name}`}>
        <ProductImage className="aspect-[4/5] rounded-none border-0" product={product} variant="image" />
        {inCart > 0 ? (
          <span className="absolute left-2 top-2 rounded-md bg-ink px-2 py-1 text-[11px] font-bold uppercase leading-none text-ochre shadow-[0_3px_10px_oklch(11%_0.01_50_/_0.18)]">
            In cart · {inCart}
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-3 sm:p-3.5">
        <div className="mb-2 flex flex-wrap gap-1.5">
          <Badge className="px-2 py-0.5">{product.type}</Badge>
          <Badge className="px-2 py-0.5">{product.gender}</Badge>
        </div>

        <Link href={href}>
          <h2 className="font-display text-lg font-extrabold leading-tight text-foreground transition hover:text-ochre-dark sm:text-xl">
            {product.name}
          </h2>
        </Link>

        <div className="mt-1 text-xs text-muted-foreground sm:text-sm">{product.colour}</div>

        <div className="mt-2">
          <div className="text-base font-semibold text-foreground sm:text-lg">{formatPrice(product.price)}</div>
          <p className="mt-1 text-xs font-medium text-muted-foreground">
            {product.quantity > 0
              ? inCart > 0
                ? `${inCart} in cart · ${remainingStock} left`
                : `${product.quantity} in stock`
              : "Sold out for now."}
          </p>
        </div>

        {actionError ? (
          <p
            className="mt-2 rounded-md border border-destructive/20 bg-destructive-soft px-2.5 py-2 text-xs font-semibold text-destructive"
            role="alert"
          >
            {actionError}
          </p>
        ) : null}

        <div className="mt-auto pt-3">
          {inCart > 0 ? (
            <div
              aria-label={`${product.name} cart quantity`}
              className="grid h-10 grid-cols-[44px_1fr_44px] overflow-hidden rounded-md border border-ochre/50 bg-cream shadow-inner shadow-ink/5"
              role="group"
            >
              <button
                aria-label={`Decrease ${product.name} quantity`}
                className="grid place-items-center bg-bone-deep text-lg font-semibold text-foreground transition hover:bg-ochre-light disabled:opacity-45"
                disabled={isUpdating}
                onClick={() => updateQuantity(inCart - 1)}
                type="button"
              >
                -
              </button>
              <div className="grid place-items-center border-x border-ochre/35 bg-ochre-light/55 px-2 text-center">
                <span className="text-[11px] font-semibold uppercase leading-none text-muted-foreground">
                  In cart
                </span>
                <span className="-mt-0.5 text-base font-bold leading-none text-foreground">{inCart}</span>
              </div>
              <button
                aria-label={`Increase ${product.name} quantity`}
                className="grid place-items-center bg-ochre text-lg font-semibold text-ink transition hover:bg-ochre-dark hover:text-cream disabled:bg-bone-deep disabled:text-stone disabled:opacity-70"
                disabled={isUpdating || !canAdd}
                onClick={() => updateQuantity(inCart + 1)}
                title={canAdd ? "Add one more" : "All available stock is in cart"}
                type="button"
              >
                +
              </button>
            </div>
          ) : (
            <Button
              aria-label={`Add ${product.name} to cart`}
              className="h-10 w-full px-3 text-[13px]"
              disabled={isUpdating || product.quantity === 0}
              onClick={handleAdd}
            >
              {product.quantity === 0 ? "Sold out for now." : isUpdating ? "Adding..." : "Add to Cart"}
            </Button>
          )}
        </div>
      </div>
    </ProductCardShell>
  );
}
