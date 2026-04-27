import type { HydratedDocument } from "mongoose";
import mongoose from "mongoose";

import { ApiError } from "../../lib/api-error.js";
import { removeProductFromCarts } from "../cart/service.js";
import { Product, type ProductDocument } from "./model.js";
import { buildProductQuery } from "./query.js";
import type { CreateProductInput, ListProductsQuery } from "./schemas.js";

export type SerializedProduct = {
  id: string;
  name: string;
  type: string;
  gender: string;
  colour: string;
  price: number;
  quantity: number;
  imageUrl: string;
  description: string;
  ownerId: string;
};

export function serializeProduct(
  product: HydratedDocument<ProductDocument>,
): SerializedProduct {
  return {
    id: product._id.toString(),
    name: product.name,
    type: product.type,
    gender: product.gender,
    colour: product.colour,
    price: product.price,
    quantity: product.quantity,
    imageUrl: product.imageUrl,
    description: product.description,
    ownerId: product.ownerId.toString(),
  };
}

function ensureObjectId(id: string) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(404, "NOT_FOUND", "Product was not found.");
  }
}

export async function listProducts(query: ListProductsQuery) {
  const filter = buildProductQuery(query);
  const skip = (query.page - 1) * query.limit;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(query.limit),
    Product.countDocuments(filter),
  ]);

  return {
    products: products.map(serializeProduct),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
}

export async function getProductById(id: string) {
  ensureObjectId(id);

  const product = await Product.findById(id);

  if (!product) {
    throw new ApiError(404, "NOT_FOUND", "Product was not found.");
  }

  return serializeProduct(product);
}

export async function createProduct(input: CreateProductInput, ownerId: string) {
  const product = await Product.create({
    ...input,
    ownerId,
  });

  return serializeProduct(product);
}

export async function listProductsByOwner(ownerId: string) {
  const products = await Product.find({ ownerId }).sort({ createdAt: -1, _id: -1 });

  return products.map(serializeProduct);
}

export async function deleteProductByOwner(id: string, ownerId: string) {
  ensureObjectId(id);

  const product = await Product.findById(id);

  if (!product) {
    throw new ApiError(404, "NOT_FOUND", "Product was not found.");
  }

  if (product.ownerId.toString() !== ownerId) {
    throw new ApiError(403, "FORBIDDEN", "Only the product owner can delete this product.");
  }

  await product.deleteOne();
  await removeProductFromCarts(id);
}
