"use client";

import { Button } from "@/components/ui";
import type { CatalogueFilters } from "./filter-panel";
import { PRICE_RANGES } from "./filter-panel";

function getPriceLabel(value?: string) {
  return PRICE_RANGES.find((range) => range.value === value)?.label;
}

type ActiveChip = {
  key: keyof CatalogueFilters | "search";
  label: string;
};

function isActiveChip(chip: ActiveChip | null): chip is ActiveChip {
  return chip !== null;
}

export function ActiveFilterChips({
  filters,
  onClear,
  onRemove,
  search,
}: {
  filters: CatalogueFilters;
  onClear: () => void;
  onRemove: (key: keyof CatalogueFilters | "search") => void;
  search?: string;
}) {
  const chips = [
    search ? { key: "search" as const, label: `Search: ${search}` } : null,
    filters.gender ? { key: "gender" as const, label: `Gender: ${filters.gender}` } : null,
    filters.colour ? { key: "colour" as const, label: `Colour: ${filters.colour}` } : null,
    filters.priceRange
      ? { key: "priceRange" as const, label: `Price range: ${getPriceLabel(filters.priceRange)}` }
      : null,
    filters.type ? { key: "type" as const, label: `Type: ${filters.type}` } : null,
  ].filter(isActiveChip);

  if (chips.length === 0) {
    return null;
  }

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button
          className="rounded-full border border-ochre/40 bg-ochre-light px-2.5 py-1 text-xs font-medium text-ochre-dark transition hover:border-ochre hover:text-foreground"
          key={chip.key}
          onClick={() => onRemove(chip.key)}
          type="button"
        >
          {chip.label}
          <span className="ml-1.5">×</span>
        </button>
      ))}
      <Button size="sm" variant="ghost" onClick={onClear}>
        Clear all
      </Button>
    </div>
  );
}
