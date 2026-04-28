import { Suspense } from "react";
import { CatalogueView } from "@/components/product";
import { Container } from "@/components/layout";
import { Skeleton } from "@/components/ui";

export default function Home() {
  return (
    <Suspense fallback={<CatalogueFallback />}>
      <CatalogueView />
    </Suspense>
  );
}

function CatalogueFallback() {
  return (
    <Container className="py-8 sm:py-12">
      <Skeleton className="h-72 w-full" />
      <div className="mt-8 grid gap-6 lg:grid-cols-[280px_1fr]">
        <Skeleton className="hidden h-120 lg:block" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton className="h-92" key={index} />
          ))}
        </div>
      </div>
    </Container>
  );
}
