"use client";

import { useState } from "react";
import Image from "next/image";

import { BRAND } from "@/lib/constants";
import {
  getProductColourValue,
  getProductImageUrl,
  isLightProductColour,
  normaliseProductColour,
} from "@/lib/product-colours";
import type { CartProduct, Product } from "@/lib/types";
import { cn } from "@/components/ui";

type ProductImageProps = {
  product?: Product | CartProduct;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
  variant?: "image" | "swatch";
};

export function ProductImage({
  product,
  className,
  imageClassName,
  priority = false,
  variant = "image",
}: ProductImageProps) {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const imageUrl = product ? getProductImageUrl(product.imageUrl, product.colour) : "";

  if (!product) {
    return (
      <div
        className={cn(
          "grid h-full min-h-32 w-full place-items-center rounded-md border border-border bg-bone-deep",
          className,
        )}
      >
        <Image alt="" height={56} src={BRAND.iconPath} width={56} />
      </div>
    );
  }

  const showImage = variant === "image" && Boolean(imageUrl) && failedImageUrl !== imageUrl;
  const isLight = isLightProductColour(product.colour);
  const colourValue = getProductColourValue(product.colour);
  const colourName = normaliseProductColour(product.colour);

  return (
    <div
      className={cn(
        "relative isolate grid h-full min-h-0 w-full overflow-hidden rounded-md border border-border bg-bone-deep",
        className,
      )}
      style={!showImage ? { backgroundColor: colourValue } : undefined}
    >
      {showImage ? (
        <Image
          alt={product.name}
          className={cn("object-cover", imageClassName)}
          fill
          priority={priority}
          onError={() => setFailedImageUrl(imageUrl)}
          sizes="(min-width: 1024px) 50vw, 100vw"
          src={imageUrl}
          unoptimized
        />
      ) : (
        <div className="flex h-full min-h-32 flex-col items-center justify-center gap-3 px-4 text-center">
          <span
            aria-hidden="true"
            className={cn(
              "font-display text-6xl font-black leading-none opacity-25",
              isLight ? "text-ink" : "text-cream",
            )}
          >
            K
          </span>
          <span
            className={cn(
              "font-mono text-[10px] font-semibold uppercase leading-tight tracking-[0.12em]",
              isLight ? "text-ink-muted" : "text-bone",
            )}
          >
            {colourName}
          </span>
        </div>
      )}

      {product.quantity === 0 ? (
        <span className="absolute right-3 top-3 rounded-full bg-ink/80 px-3 py-1 text-[11px] font-semibold text-bone">
          Sold out
        </span>
      ) : product.quantity <= 3 ? (
        <span className="absolute right-3 top-3 rounded-full bg-primary px-3 py-1 text-[11px] font-semibold text-primary-foreground">
          Only {product.quantity} left
        </span>
      ) : null}
    </div>
  );
}
