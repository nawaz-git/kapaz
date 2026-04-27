import mongoose, { type HydratedDocument } from "mongoose";

import { ApiError } from "../../lib/api-error.js";
import { Product, type ProductDocument } from "../products/model.js";
import { Cart, type CartDocument } from "./model.js";
import type { CartItemInput } from "./schemas.js";

type CartItem = CartDocument["items"][number];

type ProductCard = {
  id: string;
  name: string;
  type: string;
  gender: string;
  colour: string;
  price: number;
  quantity: number;
  imageUrl: string;
  description: string;
};

export type SerializedCartItem = {
  product: ProductCard;
  quantity: number;
  subtotal: number;
};

export type SerializedCart = {
  items: SerializedCartItem[];
  total: number;
};

function toObjectId(id: string) {
  return new mongoose.Types.ObjectId(id);
}

function serializeProductCard(product: HydratedDocument<ProductDocument>): ProductCard {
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
  };
}

async function findOrCreateCart(userId: string) {
  const userObjectId = toObjectId(userId);
  const existingCart = await Cart.findOne({ userId: userObjectId });

  if (existingCart) {
    return existingCart;
  }

  try {
    return await Cart.create({
      userId: userObjectId,
      items: [],
    });
  } catch (error) {
    const cart = await Cart.findOne({ userId: userObjectId });

    if (cart) {
      return cart;
    }

    throw error;
  }
}

async function serializeCart(cart: HydratedDocument<CartDocument>): Promise<SerializedCart> {
  if (cart.items.length === 0) {
    return {
      items: [],
      total: 0,
    };
  }

  const productIds = cart.items.map((item) => item.productId);
  const products = await Product.find({ _id: { $in: productIds } });
  const productsById = new Map(
    products.map((product) => [product._id.toString(), product]),
  );

  const activeItems: CartItem[] = [];
  const responseItems: SerializedCartItem[] = [];

  for (const item of cart.items) {
    const product = productsById.get(item.productId.toString());

    if (!product) {
      continue;
    }

    activeItems.push(item);
    responseItems.push({
      product: serializeProductCard(product),
      quantity: item.quantity,
      subtotal: product.price * item.quantity,
    });
  }

  if (activeItems.length !== cart.items.length) {
    cart.items.splice(0, cart.items.length, ...activeItems);
    await cart.save();
  }

  const total = responseItems.reduce((sum, item) => sum + item.subtotal, 0);

  return {
    items: responseItems,
    total,
  };
}

export async function getCart(userId: string) {
  const cart = await findOrCreateCart(userId);

  return serializeCart(cart);
}

export async function setCartItem(userId: string, input: CartItemInput) {
  const product = await Product.findById(input.productId);

  if (!product) {
    throw new ApiError(404, "NOT_FOUND", "Product was not found.");
  }

  if (product.quantity === 0 || input.quantity > product.quantity) {
    throw new ApiError(
      409,
      "STOCK_LIMIT",
      `Only ${product.quantity} items available.`,
    );
  }

  const cart = await findOrCreateCart(userId);
  const productId = toObjectId(input.productId);
  const existingItem = cart.items.find(
    (item: CartItem) => item.productId.toString() === input.productId,
  );

  if (existingItem) {
    existingItem.quantity = input.quantity;
  } else {
    cart.items.push({
      productId,
      quantity: input.quantity,
    });
  }

  await cart.save();

  return serializeCart(cart);
}

export async function removeCartItem(userId: string, productId: string) {
  const cart = await findOrCreateCart(userId);
  const originalLength = cart.items.length;

  cart.items.pull({ productId: toObjectId(productId) });

  if (cart.items.length === originalLength) {
    cart.items.splice(
      0,
      cart.items.length,
      ...cart.items.filter((item: CartItem) => item.productId.toString() !== productId),
    );
  }

  await cart.save();

  return serializeCart(cart);
}

export async function removeProductFromCarts(productId: string) {
  await Cart.updateMany(
    { "items.productId": toObjectId(productId) },
    {
      $pull: {
        items: {
          productId: toObjectId(productId),
        },
      },
    },
  );
}
