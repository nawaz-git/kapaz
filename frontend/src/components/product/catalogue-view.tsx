"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { ActiveFilterChips, FilterPanel, PRICE_RANGES, type CatalogueFilters } from "@/components/filters";
import { Container } from "@/components/layout";
import { Button } from "@/components/ui";
import { productApi } from "@/lib/api";
import { BRAND } from "@/lib/constants";
import type { Pagination, Product, ProductListQuery } from "@/lib/types";
import { ProductGrid } from "./product-grid";

const DEFAULT_LIMIT = 12;

type CatalogueState = {
  error: string | null;
  loading: boolean;
  pagination: Pagination | null;
  products: Product[];
};

function getParam(searchParams: URLSearchParams, key: string) {
  return searchParams.get(key)?.trim() || undefined;
}

function readFilters(searchParams: URLSearchParams): CatalogueFilters {
  const minPrice = getParam(searchParams, "minPrice");
  const maxPrice = getParam(searchParams, "maxPrice");
  const priceRange = PRICE_RANGES.find(
    (range) =>
      String(range.minPrice) === (minPrice ?? "") &&
      (range.maxPrice === undefined ? maxPrice === undefined : String(range.maxPrice) === maxPrice),
  )?.value;

  return {
    gender: getParam(searchParams, "gender"),
    colour: getParam(searchParams, "colour"),
    type: getParam(searchParams, "type"),
    priceRange,
  };
}

function getPage(searchParams: URLSearchParams) {
  const page = Number(searchParams.get("page") ?? 1);

  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}

function priceRangeToQuery(value?: string) {
  const range = PRICE_RANGES.find((item) => item.value === value);

  if (!range) {
    return {};
  }

  return {
    minPrice: range.minPrice,
    maxPrice: range.maxPrice,
  };
}

function buildApiQuery(searchParams: URLSearchParams): ProductListQuery {
  const filters = readFilters(searchParams);
  const priceQuery = priceRangeToQuery(filters.priceRange);

  return {
    search: getParam(searchParams, "search"),
    gender: filters.gender,
    colour: filters.colour,
    type: filters.type,
    minPrice: priceQuery.minPrice,
    maxPrice: priceQuery.maxPrice,
    page: getPage(searchParams),
    limit: DEFAULT_LIMIT,
  };
}

function makeReturnPath(pathname: string, searchParams: URLSearchParams) {
  const query = searchParams.toString();

  return query ? `${pathname}?${query}` : pathname;
}

export function CatalogueView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [catalogue, setCatalogue] = useState<CatalogueState>({
    error: null,
    loading: true,
    pagination: null,
    products: [],
  });

  const paramsKey = searchParams.toString();
  const currentParams = useMemo(() => new URLSearchParams(paramsKey), [paramsKey]);
  const activeSearch = getParam(currentParams, "search") ?? "";
  const filters = readFilters(currentParams);
  const returnPath = makeReturnPath(pathname, currentParams);

  function replaceParams(updater: (params: URLSearchParams) => void) {
    const nextParams = new URLSearchParams(currentParams);
    updater(nextParams);

    const nextQuery = nextParams.toString();
    router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, { scroll: false });
  }

  function handleFilterChange(nextFilters: CatalogueFilters) {
    replaceParams((params) => {
      const priceQuery = priceRangeToQuery(nextFilters.priceRange);

      for (const key of ["gender", "colour", "type"] as const) {
        if (nextFilters[key]) {
          params.set(key, nextFilters[key]);
        } else {
          params.delete(key);
        }
      }

      if (priceQuery.minPrice !== undefined) {
        params.set("minPrice", String(priceQuery.minPrice));
      } else {
        params.delete("minPrice");
      }

      if (priceQuery.maxPrice !== undefined) {
        params.set("maxPrice", String(priceQuery.maxPrice));
      } else {
        params.delete("maxPrice");
      }

      params.delete("page");
    });
  }

  function handleClearAll() {
    router.replace(pathname, { scroll: false });
  }

  function handleRemoveFilter(key: keyof CatalogueFilters | "search") {
    replaceParams((params) => {
      if (key === "search") {
        params.delete("search");
      } else if (key === "priceRange") {
        params.delete("minPrice");
        params.delete("maxPrice");
      } else {
        params.delete(key);
      }

      params.delete("page");
    });
  }

  function handlePageChange(nextPage: number) {
    replaceParams((params) => {
      if (nextPage <= 1) {
        params.delete("page");
      } else {
        params.set("page", String(nextPage));
      }
    });
  }

  useEffect(() => {
    let ignore = false;

    async function loadProducts() {
      setCatalogue((current) => ({ ...current, error: null, loading: true }));

      const result = await productApi.list(buildApiQuery(currentParams));

      if (ignore) {
        return;
      }

      if (!result.ok) {
        setCatalogue({
          error: result.error.message,
          loading: false,
          pagination: null,
          products: [],
        });
        return;
      }

      setCatalogue({
        error: null,
        loading: false,
        pagination: result.data.pagination,
        products: result.data.products,
      });
    }

    void loadProducts();

    return () => {
      ignore = true;
    };
  }, [currentParams]);

  const total = catalogue.pagination?.total ?? catalogue.products.length;
  const page = catalogue.pagination?.page ?? getPage(currentParams);
  const totalPages = catalogue.pagination?.totalPages ?? 1;
  const activeFilterCount = [
    activeSearch,
    filters.gender,
    filters.colour,
    filters.priceRange,
    filters.type,
  ].filter(Boolean).length;

  return (
    <>
      <section className="bg-ink">
        <Container className="relative isolate overflow-hidden py-9 sm:py-12 lg:py-14">
          <div className="max-w-xl">
            <h1 className="font-display text-6xl font-black leading-[0.88] text-cream sm:text-7xl lg:text-8xl">
              EVERYDAY
              <br />
              TEES.
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-6 text-stone-light sm:text-base">
              Simple. Well-made. Built for comfort.
            </p>
          </div>

          <Image
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 right-8 z-[-1] hidden opacity-[0.12] invert lg:block"
            height={180}
            src={BRAND.iconPath}
            width={180}
          />
        </Container>
      </section>

      <Container className="py-6 sm:py-10">
        <section className="grid gap-6 lg:grid-cols-[200px_1fr] lg:items-start lg:gap-12">
          <aside className="hidden lg:block">
            <FilterPanel
              filters={filters}
              onChange={handleFilterChange}
              onReset={handleClearAll}
            />
          </aside>

          <div className="grid min-w-0 gap-5">
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-sm text-muted-foreground">
                {catalogue.loading ? "Fetching fresh tees..." : `${total} product${total === 1 ? "" : "s"}`}
              </p>

              <Button
                aria-controls="mobile-catalogue-filters"
                aria-expanded={filtersOpen}
                className="ml-auto lg:hidden"
                onClick={() => setFiltersOpen(true)}
                size="sm"
                variant="secondary"
              >
                <FilterIcon />
                Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
              </Button>

              <ActiveFilterChips
                filters={filters}
                onClear={handleClearAll}
                onRemove={handleRemoveFilter}
                search={activeSearch}
              />
            </div>

            <ProductGrid
              error={catalogue.error}
              loading={catalogue.loading}
              products={catalogue.products}
              returnPath={returnPath}
            />

            {!catalogue.loading && !catalogue.error && totalPages > 1 ? (
              <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
                <Button
                  disabled={page <= 1}
                  onClick={() => handlePageChange(page - 1)}
                  variant="secondary"
                >
                  Previous
                </Button>
                <span className="text-sm font-medium text-muted-foreground">
                  Page {page} of {totalPages}
                </span>
                <Button
                  disabled={page >= totalPages}
                  onClick={() => handlePageChange(page + 1)}
                  variant="secondary"
                >
                  Next
                </Button>
              </div>
            ) : null}
          </div>
        </section>
      </Container>

      {filtersOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-labelledby="mobile-filters-title">
          <button
            aria-label="Close filters"
            className="absolute inset-0 bg-ink/30"
            onClick={() => setFiltersOpen(false)}
            type="button"
          />
          <div
            className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-hidden rounded-t-lg border-t border-border bg-cream shadow-[0_-8px_32px_oklch(11%_0.01_50_/_0.12)]"
            id="mobile-catalogue-filters"
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 className="font-display text-xl font-extrabold text-foreground" id="mobile-filters-title">
                Filters
              </h2>
              <button
                className="grid size-9 place-items-center rounded-md text-xl leading-none text-stone transition hover:bg-bone-deep hover:text-foreground"
                onClick={() => setFiltersOpen(false)}
                type="button"
              >
                <span className="sr-only">Close filters</span>
                ×
              </button>
            </div>
            <div className="max-h-[calc(85vh-73px)] overflow-y-auto px-5 py-5">
              <FilterPanel
                filters={filters}
                onChange={handleFilterChange}
                onReset={handleClearAll}
                showHeading={false}
              />
              <Button className="mt-6 w-full" onClick={() => setFiltersOpen(false)}>
                Show results
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function FilterIcon() {
  return (
    <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 20 20">
      <path d="M3 6h14M6 10h8M9 14h2" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
    </svg>
  );
}
