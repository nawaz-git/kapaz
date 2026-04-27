import type { FilterQuery } from "mongoose";

import type { ProductDocument } from "./model.js";
import type { ListProductsQuery } from "./schemas.js";

const searchableFields = ["name", "type", "gender", "colour"] as const;

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function exactCaseInsensitive(value: string) {
  return new RegExp(`^${escapeRegExp(value)}$`, "i");
}

export function buildProductQuery(query: ListProductsQuery): FilterQuery<ProductDocument> {
  const andFilters: FilterQuery<ProductDocument>[] = [];

  if (query.search) {
    const terms = query.search.split(/\s+/).filter(Boolean);

    for (const term of terms) {
      const regex = new RegExp(escapeRegExp(term), "i");

      andFilters.push({
        $or: searchableFields.map((field) => ({ [field]: regex })),
      });
    }
  }

  if (query.gender) {
    andFilters.push({ gender: exactCaseInsensitive(query.gender) });
  }

  if (query.colour) {
    andFilters.push({ colour: exactCaseInsensitive(query.colour) });
  }

  if (query.type) {
    andFilters.push({ type: exactCaseInsensitive(query.type) });
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    andFilters.push({
      price: {
        ...(query.minPrice !== undefined ? { $gte: query.minPrice } : {}),
        ...(query.maxPrice !== undefined ? { $lte: query.maxPrice } : {}),
      },
    });
  }

  if (andFilters.length === 0) {
    return {};
  }

  if (andFilters.length === 1) {
    return andFilters[0];
  }

  return {
    $and: andFilters,
  };
}
