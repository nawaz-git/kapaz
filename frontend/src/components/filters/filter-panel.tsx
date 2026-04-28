"use client";

import { useId } from "react";

import { Button, cn } from "@/components/ui";
import { getProductColourValue, PRODUCT_COLOUR_OPTIONS } from "@/lib/product-colours";

export type CatalogueFilters = {
  gender?: string;
  colour?: string;
  type?: string;
  priceRange?: string;
};

export const GENDER_OPTIONS = ["Men", "Women", "Unisex"] as const;
export const COLOUR_OPTIONS = PRODUCT_COLOUR_OPTIONS;
export const TYPE_OPTIONS = [
  "Crew Neck",
  "Polo",
  "V Neck",
  "Oversized",
  "Crop",
  "Henley",
  "Longline",
  "Relaxed",
  "Pocket",
  "Performance",
] as const;

export const PRICE_RANGES = [
  { label: "Under ₹600", value: "0-600", minPrice: 0, maxPrice: 600 },
  { label: "₹600 to ₹800", value: "600-800", minPrice: 600, maxPrice: 800 },
  { label: "₹800 and above", value: "800-", minPrice: 800, maxPrice: undefined },
] as const;

function SectionLabel({ children }: { children: string }) {
  return (
    <legend className="mb-3 border-b border-border pb-2 text-xs font-semibold text-muted-foreground">
      {children}
    </legend>
  );
}

function CheckMark() {
  return (
    <svg aria-hidden="true" className="size-2.5" fill="none" viewBox="0 0 10 8">
      <path d="M1 4l3 3 5-6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
    </svg>
  );
}

function RadioFilterGroup({
  label,
  onSelect,
  options,
  value,
}: {
  label: string;
  onSelect: (value: string | undefined) => void;
  options: readonly string[];
  value?: string;
}) {
  const groupName = useId();

  return (
    <fieldset>
      <SectionLabel>{label}</SectionLabel>
      <div className="grid gap-2">
        {options.map((option) => {
          const selected = value === option;

          return (
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground" key={option}>
              <span
                className={cn(
                  "grid size-4 shrink-0 place-items-center rounded-full border transition",
                  selected ? "border-ochre bg-ochre" : "border-stone bg-cream",
                )}
              >
                {selected ? <span className="size-1.5 rounded-full bg-ink" /> : null}
              </span>
              <input
                checked={selected}
                className="sr-only"
                name={groupName}
                onChange={() => onSelect(option)}
                type="radio"
              />
              {option}
            </label>
          );
        })}
      </div>
      {value ? (
        <button
          className="mt-2 text-xs font-medium text-ochre-dark transition hover:text-foreground"
          onClick={() => onSelect(undefined)}
          type="button"
        >
          Any gender
        </button>
      ) : null}
    </fieldset>
  );
}

function CheckboxFilterGroup({
  label,
  onSelect,
  options,
  value,
}: {
  label: string;
  onSelect: (value: string | undefined) => void;
  options: readonly string[];
  value?: string;
}) {
  return (
    <fieldset>
      <SectionLabel>{label}</SectionLabel>
      <div className="grid gap-2">
        {options.map((option) => {
          const selected = value === option;

          return (
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground" key={option}>
              <span
                className={cn(
                  "grid size-4 shrink-0 place-items-center rounded-[3px] border transition",
                  selected ? "border-ochre bg-ochre text-ink" : "border-stone bg-cream text-transparent",
                )}
              >
                {selected ? <CheckMark /> : null}
              </span>
              <input
                checked={selected}
                className="sr-only"
                onChange={() => onSelect(selected ? undefined : option)}
                type="checkbox"
              />
              {option}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function ColourFilterGroup({
  onSelect,
  value,
}: {
  onSelect: (value: string | undefined) => void;
  value?: string;
}) {
  return (
    <fieldset>
      <SectionLabel>Colour</SectionLabel>
      <div className="grid gap-2">
        {COLOUR_OPTIONS.map((option) => {
          const selected = value === option;

          return (
            <label
              className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground"
              key={option}
            >
              <span
                className={cn(
                  "grid size-4 shrink-0 place-items-center rounded-[3px] border transition",
                  selected ? "border-ochre bg-ochre text-ink" : "border-stone bg-cream text-transparent",
                )}
              >
                {selected ? <CheckMark /> : null}
              </span>
              <span
                aria-hidden="true"
                className="size-4 shrink-0 rounded-full border border-border shadow-[0_0_0_1px_oklch(74%_0.011_65_/_0.25)]"
                style={{ backgroundColor: getProductColourValue(option) }}
              />
              <input
                checked={selected}
                className="sr-only"
                onChange={() => onSelect(selected ? undefined : option)}
                type="checkbox"
              />
              {option}
            </label>
          );
        })}
      </div>
      {value ? (
        <p className="mt-2 text-xs font-medium text-muted-foreground">Selected: {value}</p>
      ) : null}
    </fieldset>
  );
}

function PriceRangeSlider({
  onSelect,
  value,
}: {
  onSelect: (value: string | undefined) => void;
  value?: string;
}) {
  const selectedIndex = value ? PRICE_RANGES.findIndex((range) => range.value === value) + 1 : 0;
  const sliderValue = selectedIndex > 0 ? selectedIndex : 0;
  const selectedLabel = sliderValue === 0 ? "Any price" : PRICE_RANGES[sliderValue - 1]?.label;

  return (
    <fieldset>
      <SectionLabel>Price range</SectionLabel>
      <div className="grid gap-2">
        <div className="flex items-center justify-between gap-3 font-mono text-xs text-muted-foreground">
          <span>Any</span>
          <span>{selectedLabel}</span>
        </div>
        <input
          aria-label="Price range"
          className="h-2 w-full cursor-pointer accent-ochre-dark"
          max={PRICE_RANGES.length}
          min={0}
          onChange={(event) => {
            const nextIndex = Number(event.target.value);
            onSelect(nextIndex === 0 ? undefined : PRICE_RANGES[nextIndex - 1]?.value);
          }}
          step={1}
          type="range"
          value={sliderValue}
        />
      </div>
    </fieldset>
  );
}

export function FilterPanel({
  className,
  filters,
  onChange,
  onReset,
  showHeading = true,
}: {
  className?: string;
  filters: CatalogueFilters;
  onChange: (filters: CatalogueFilters) => void;
  onReset: () => void;
  showHeading?: boolean;
}) {
  return (
    <div className={cn("grid gap-5", className)}>
      {showHeading ? (
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-extrabold text-foreground">Filters</h2>
          <Button size="sm" variant="ghost" onClick={onReset}>
            Clear
          </Button>
        </div>
      ) : (
        <div className="flex justify-end">
          <Button size="sm" variant="ghost" onClick={onReset}>
            Clear all
          </Button>
        </div>
      )}

      <RadioFilterGroup
        label="Gender"
        onSelect={(gender) => onChange({ ...filters, gender })}
        options={GENDER_OPTIONS}
        value={filters.gender}
      />
      <ColourFilterGroup
        onSelect={(colour) => onChange({ ...filters, colour })}
        value={filters.colour}
      />
      <PriceRangeSlider
        onSelect={(priceRange) => onChange({ ...filters, priceRange })}
        value={filters.priceRange}
      />
      <CheckboxFilterGroup
        label="Type"
        onSelect={(type) => onChange({ ...filters, type })}
        options={TYPE_OPTIONS}
        value={filters.type}
      />
    </div>
  );
}
