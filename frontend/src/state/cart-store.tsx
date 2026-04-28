"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { cartApi, productApi } from "@/lib/api";
import type { ApiError, Cart, CartItem, CartProduct, Product } from "@/lib/types";
import { useAuth } from "./auth-store";

type CartStatus = "idle" | "loading" | "ready" | "anonymous";

type CartContextValue = {
  cart: Cart;
  status: CartStatus;
  error: ApiError | null;
  count: number;
  loadCart: () => Promise<Cart | null>;
  refreshCount: () => Promise<number>;
  setItem: (productId: string, quantity: number) => Promise<Cart>;
  removeItem: (productId: string) => Promise<Cart>;
  clearLocalCart: () => void;
  clearError: () => void;
};

const emptyCart: Cart = {
  items: [],
  total: 0,
};

const GUEST_CART_STORAGE_KEY = "kapaz:guest-cart";

const CartContext = createContext<CartContextValue | null>(null);

function getCartCount(cart: Cart) {
  return cart.items.reduce((sum, item) => sum + item.quantity, 0);
}

function createStockLimitError(quantity: number): ApiError {
  return {
    code: "STOCK_LIMIT",
    message: `Only ${quantity} items available.`,
    status: 409,
  };
}

function toCartProduct(product: Product): CartProduct {
  return {
    id: product.id,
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

function isCartProduct(value: unknown): value is CartProduct {
  if (!value || typeof value !== "object") {
    return false;
  }

  const product = value as Partial<CartProduct>;

  return (
    typeof product.id === "string" &&
    typeof product.name === "string" &&
    typeof product.type === "string" &&
    typeof product.gender === "string" &&
    typeof product.colour === "string" &&
    typeof product.price === "number" &&
    typeof product.quantity === "number" &&
    typeof product.imageUrl === "string" &&
    typeof product.description === "string"
  );
}

function normalizeQuantity(quantity: number) {
  if (!Number.isFinite(quantity)) {
    return 0;
  }

  return Math.max(0, Math.floor(quantity));
}

function normalizeCart(items: CartItem[]): Cart {
  const normalizedItems = items.reduce<CartItem[]>((nextItems, item) => {
    if (!isCartProduct(item.product)) {
      return nextItems;
    }

    const stock = normalizeQuantity(item.product.quantity);
    const quantity = Math.min(normalizeQuantity(item.quantity), stock);

    if (quantity <= 0) {
      return nextItems;
    }

    nextItems.push({
      product: item.product,
      quantity,
      subtotal: item.product.price * quantity,
    });

    return nextItems;
  }, []);

  return {
    items: normalizedItems,
    total: normalizedItems.reduce((sum, item) => sum + item.subtotal, 0),
  };
}

function readGuestCart(): Cart {
  if (typeof window === "undefined") {
    return emptyCart;
  }

  try {
    const storedCart = window.localStorage.getItem(GUEST_CART_STORAGE_KEY);

    if (!storedCart) {
      return emptyCart;
    }

    const parsedCart = JSON.parse(storedCart) as Partial<Cart>;

    if (!Array.isArray(parsedCart.items)) {
      return emptyCart;
    }

    return normalizeCart(parsedCart.items as CartItem[]);
  } catch {
    return emptyCart;
  }
}

function writeGuestCart(cart: Cart) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(GUEST_CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Keep in-memory cart usable if localStorage is unavailable.
  }
}

function removeGuestCart() {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.removeItem(GUEST_CART_STORAGE_KEY);
  } catch {
    // Ignore storage cleanup failures; state still clears below.
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, status: authStatus, user } = useAuth();
  const userId = user?.id;
  const [cart, setCart] = useState<Cart>(emptyCart);
  const [status, setStatus] = useState<CartStatus>("idle");
  const [error, setError] = useState<ApiError | null>(null);
  const mergeInProgressRef = useRef(false);
  const mergedUserIdRef = useRef<string | null>(null);

  const loadGuestCart = useCallback(() => {
    const guestCart = readGuestCart();

    setCart(guestCart);
    setStatus("anonymous");
    setError(null);

    return guestCart;
  }, []);

  const saveGuestCart = useCallback((nextCart: Cart) => {
    writeGuestCart(nextCart);
    setCart(nextCart);
    setStatus("anonymous");
    setError(null);

    return nextCart;
  }, []);

  const clearLocalCart = useCallback(() => {
    removeGuestCart();
    setCart(emptyCart);
    setStatus("anonymous");
    setError(null);
  }, []);

  const loadCart = useCallback(async () => {
    if (!isAuthenticated) {
      return loadGuestCart();
    }

    setStatus("loading");
    const result = await cartApi.get();

    if (!result.ok) {
      setStatus("ready");
      setError(result.error);
      return null;
    }

    setCart(result.data.cart);
    setStatus("ready");
    setError(null);
    return result.data.cart;
  }, [isAuthenticated, loadGuestCart]);

  const setItem = useCallback(
    async (productId: string, quantity: number) => {
      if (!isAuthenticated) {
        const guestCart = status === "anonymous" ? cart : readGuestCart();
        const nextQuantity = normalizeQuantity(quantity);

        if (nextQuantity <= 0) {
          const nextCart = normalizeCart(
            guestCart.items.filter((item) => item.product.id !== productId),
          );

          return saveGuestCart(nextCart);
        }

        const existingItemIndex = guestCart.items.findIndex(
          (item) => item.product.id === productId,
        );
        const existingItem = existingItemIndex >= 0 ? guestCart.items[existingItemIndex] : null;
        let product = existingItem?.product;

        if (!product) {
          const productResult = await productApi.get(productId);

          if (!productResult.ok) {
            setError(productResult.error);
            throw productResult.error;
          }

          product = toCartProduct(productResult.data.product);
        }

        if (product.quantity === 0 || nextQuantity > product.quantity) {
          const stockLimitError = createStockLimitError(product.quantity);

          setError(stockLimitError);
          throw stockLimitError;
        }

        const nextItem = {
          product,
          quantity: nextQuantity,
          subtotal: product.price * nextQuantity,
        };
        const nextItems =
          existingItemIndex >= 0
            ? guestCart.items.map((item, index) => (index === existingItemIndex ? nextItem : item))
            : [...guestCart.items, nextItem];
        const nextCart = normalizeCart(nextItems);

        return saveGuestCart(nextCart);
      }

      const result =
        quantity <= 0
          ? await cartApi.removeItem(productId)
          : await cartApi.setItem({ productId, quantity });

      if (!result.ok) {
        setError(result.error);
        throw result.error;
      }

      setCart(result.data.cart);
      setStatus("ready");
      setError(null);
      return result.data.cart;
    },
    [cart, isAuthenticated, saveGuestCart, status],
  );

  const removeItem = useCallback(
    async (productId: string) => {
      if (!isAuthenticated) {
        const guestCart = status === "anonymous" ? cart : readGuestCart();
        const nextCart = normalizeCart(
          guestCart.items.filter((item) => item.product.id !== productId),
        );

        return saveGuestCart(nextCart);
      }

      const result = await cartApi.removeItem(productId);

      if (!result.ok) {
        setError(result.error);
        throw result.error;
      }

      setCart(result.data.cart);
      setStatus("ready");
      setError(null);
      return result.data.cart;
    },
    [cart, isAuthenticated, saveGuestCart, status],
  );

  const refreshCount = useCallback(async () => {
    const nextCart = await loadCart();
    return nextCart ? getCartCount(nextCart) : 0;
  }, [loadCart]);

  const mergeGuestCartIntoBackend = useCallback(async () => {
    if (!isAuthenticated || !userId || mergeInProgressRef.current) {
      return;
    }

    const guestCart = readGuestCart();

    if (guestCart.items.length === 0) {
      mergedUserIdRef.current = userId;
      void loadCart();
      return;
    }

    mergeInProgressRef.current = true;
    setStatus("loading");

    const backendResult = await cartApi.get();

    if (!backendResult.ok) {
      mergeInProgressRef.current = false;
      setStatus("ready");
      setError(backendResult.error);
      return;
    }

    let nextCart = backendResult.data.cart;

    for (const guestItem of guestCart.items) {
      const existingQuantity =
        nextCart.items.find((item) => item.product.id === guestItem.product.id)?.quantity ?? 0;
      const mergedQuantity = existingQuantity + guestItem.quantity;
      const nextQuantity = Math.min(mergedQuantity, guestItem.product.quantity);

      if (nextQuantity <= existingQuantity) {
        continue;
      }

      const mergeResult = await cartApi.setItem({
        productId: guestItem.product.id,
        quantity: nextQuantity,
      });

      if (!mergeResult.ok) {
        mergeInProgressRef.current = false;
        setCart(nextCart);
        setStatus("ready");
        setError(mergeResult.error);
        return;
      }

      nextCart = mergeResult.data.cart;
    }

    removeGuestCart();
    setCart(nextCart);
    setStatus("ready");
    setError(null);
    mergedUserIdRef.current = userId;
    mergeInProgressRef.current = false;
  }, [isAuthenticated, loadCart, userId]);

  useEffect(() => {
    if (authStatus === "anonymous") {
      mergedUserIdRef.current = null;
      const timeoutId = window.setTimeout(loadGuestCart, 0);

      return () => window.clearTimeout(timeoutId);
    }

    if (authStatus === "authenticated" && userId) {
      const timeoutId = window.setTimeout(() => {
        if (mergedUserIdRef.current !== userId) {
          void mergeGuestCartIntoBackend();
        } else {
          void loadCart();
        }
      }, 0);

      return () => window.clearTimeout(timeoutId);
    }
  }, [authStatus, loadCart, loadGuestCart, mergeGuestCartIntoBackend, userId]);

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      status,
      error,
      count: getCartCount(cart),
      loadCart,
      refreshCount,
      setItem,
      removeItem,
      clearLocalCart,
      clearError: () => setError(null),
    }),
    [cart, error, loadCart, refreshCount, removeItem, setItem, status, clearLocalCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within CartProvider.");
  }

  return context;
}
