import type { Product } from "@/lib/types";
import { EmptyState, Skeleton } from "@/components/ui";
import { ProductCard } from "./product-card";

export function ProductGrid({
  error,
  loading,
  products,
  returnPath,
}: {
  error?: string | null;
  loading: boolean;
  products: Product[];
  returnPath: string;
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            className="overflow-hidden rounded-lg border border-border bg-surface shadow-[var(--shadow-card)]"
            key={index}
          >
            <Skeleton className="aspect-[4/5] rounded-none" />
            <div className="grid gap-2 p-3">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-9 w-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        title="The catalogue did not load."
        description={error}
      />
    );
  }

  if (products.length === 0) {
    return (
      <EmptyState
        title="Nothing matches that combo."
        description="Try loosening a filter."
      />
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} returnPath={returnPath} />
      ))}
    </div>
  );
}
