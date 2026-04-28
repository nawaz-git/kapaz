"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { Badge, Button, Card, EmptyState, Skeleton } from "@/components/ui";
import { Container } from "@/components/layout";
import { productApi } from "@/lib/api";
import type { ApiError, Product } from "@/lib/types";
import { getApiErrorMessage } from "@/lib/utils";
import { useCart } from "@/state/cart-store";
import { useCartDrawer } from "@/state/cart-drawer-store";
import { ProductImage } from "./product-image";

type ProductDetailProps = {
  productId: string;
  returnToPath: string;
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

function stockCopy(product: Product, inCart: number) {
  if (product.quantity === 0) return "Currently out of stock.";
  if (inCart >= product.quantity) return `Only ${product.quantity} left. You have reached the cart limit.`;
  if (product.quantity <= 3) return `Only ${product.quantity} left.`;

  return `${product.quantity} pieces ready to ship.`;
}

export function ProductDetail({ productId, returnToPath }: ProductDetailProps) {
  const router = useRouter();
  const { cart, loadCart, setItem } = useCart();
  const { openCartDrawer } = useCartDrawer();
  const [product, setProduct] = useState<Product | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState<ApiError | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const cartItem = product ? cart.items.find((item) => item.product.id === product.id) : undefined;
  const inCart = cartItem?.quantity ?? 0;
  const canAdd = Boolean(product && product.quantity > 0 && inCart < product.quantity);
  const backLabel = returnToPath.startsWith("/cart") ? "Back to cart" : "Back to catalogue";

  useEffect(() => {
    let mounted = true;

    async function loadProduct() {
      setStatus("loading");
      const result = await productApi.get(productId);

      if (!mounted) return;

      if (!result.ok) {
        setError(result.error);
        setStatus("error");
        return;
      }

      setProduct(result.data.product);
      setError(null);
      setStatus("ready");
    }

    void loadProduct();

    return () => {
      mounted = false;
    };
  }, [productId]);

  const handleAdd = useCallback(async () => {
    if (!product) return;

    if (!canAdd) {
      setActionError(stockCopy(product, inCart));
      return;
    }

    setIsAdding(true);
    setActionError(null);

    try {
      await setItem(product.id, inCart + 1);
      await loadCart();
    } catch (caughtError) {
      const apiError = caughtError as ApiError;
      setActionError(
        apiError.code === "STOCK_LIMIT"
          ? `Only ${product.quantity} left. Can't add more.`
          : getApiErrorMessage(apiError),
      );
      await loadCart();
    } finally {
      setIsAdding(false);
    }
  }, [canAdd, inCart, loadCart, product, setItem]);

  if (status === "loading") {
    return (
      <Container className="py-8 sm:py-12">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,520px)_1fr]">
          <Skeleton className="aspect-[4/5] min-h-80 max-w-[520px] rounded-lg lg:max-h-[560px]" />
          <Card className="p-5 sm:p-7">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="mt-5 h-12 w-3/4" />
            <Skeleton className="mt-4 h-6 w-36" />
            <Skeleton className="mt-8 h-28" />
            <Skeleton className="mt-6 h-12 w-full" />
          </Card>
        </div>
      </Container>
    );
  }

  if (status === "error" || !product) {
    return (
      <Container className="py-10">
        <EmptyState
          action={
            <Button onClick={() => router.push("/")}>
              Back to catalogue
            </Button>
          }
          description={getApiErrorMessage(error)}
          title="Product not found."
        />
      </Container>
    );
  }

  return (
    <Container className="py-8 sm:py-12">
      <Link
        className="mb-5 inline-flex text-sm font-semibold text-muted-foreground transition hover:text-foreground"
        href={returnToPath}
      >
        {backLabel}
      </Link>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,520px)_1fr] lg:items-start">
        <div className="aspect-[4/5] min-h-80 w-full max-w-[520px] overflow-hidden rounded-lg border border-border bg-surface shadow-[var(--shadow-card)] lg:max-h-[560px]">
          <ProductImage className="h-full rounded-none border-0" priority product={product} />
        </div>

        <Card className="overflow-hidden">
          <div className="border-b border-border bg-surface px-5 py-4 sm:px-7">
            <div className="flex flex-wrap gap-2">
              <Badge>{product.type}</Badge>
              <Badge>{product.gender}</Badge>
              <Badge tone="accent">{product.colour}</Badge>
            </div>
          </div>

          <div className="p-5 sm:p-7">
            <h1 className="max-w-2xl font-display text-5xl font-black leading-[0.95] text-foreground sm:text-6xl">
              {product.name}
            </h1>
            <div className="mt-5 flex flex-wrap items-end gap-3">
              <p className="text-2xl font-semibold text-foreground">{formatPrice(product.price)}</p>
              <p className="pb-1 text-sm font-medium text-muted-foreground">
                Inclusive of all storefront charm.
              </p>
            </div>

            <div className="mt-7 grid gap-4 border-y border-border py-5 sm:grid-cols-3">
              <div>
                <p className="text-xs font-semibold uppercase text-stone">Type</p>
                <p className="mt-1 font-semibold text-foreground">{product.type}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-stone">Gender</p>
                <p className="mt-1 font-semibold text-foreground">{product.gender}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-stone">Stock</p>
                <p className="mt-1 font-semibold text-foreground">{stockCopy(product, inCart)}</p>
              </div>
            </div>

            <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground">
              {product.description}
            </p>

            {inCart > 0 ? (
              <p className="mt-5 rounded-md border border-ochre/40 bg-ochre-light px-4 py-3 text-sm font-semibold text-ochre-dark">
                {inCart} already in your cart.
              </p>
            ) : null}

            {actionError ? (
              <p className="mt-4 rounded-md border border-destructive/20 bg-destructive-soft px-4 py-3 text-sm font-semibold text-destructive">
                {actionError}
              </p>
            ) : null}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button
                className="w-full sm:w-auto"
                disabled={isAdding || product.quantity === 0}
                onClick={handleAdd}
                size="lg"
              >
                {product.quantity === 0
                  ? "Sold out for now."
                  : isAdding
                    ? "Adding..."
                    : canAdd
                      ? "Add to cart"
                      : "Cart limit reached"}
              </Button>
              <Button
                className="w-full sm:w-auto"
                onClick={openCartDrawer}
                size="lg"
                variant="secondary"
              >
                View cart
              </Button>
            </div>
          </div>
        </Card>
      </section>
    </Container>
  );
}
