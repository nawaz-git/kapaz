import { asyncHandler } from "../../lib/async-handler.js";
import type { AuthenticatedRequest } from "../../middleware/require-auth.js";
import type { CartProductParams } from "./schemas.js";
import { getCart, removeCartItem, setCartItem } from "./service.js";

export const show = asyncHandler(async (req, res) => {
  const authReq = req as AuthenticatedRequest;
  const cart = await getCart(authReq.user.id);

  res.json({
    data: {
      cart,
    },
  });
});

export const upsertItem = asyncHandler(async (req, res) => {
  const authReq = req as AuthenticatedRequest;
  const cart = await setCartItem(authReq.user.id, req.body);

  res.json({
    data: {
      cart,
    },
  });
});

export const destroyItem = asyncHandler(async (req, res) => {
  const authReq = req as AuthenticatedRequest;
  const { productId } = req.params as CartProductParams;
  const cart = await removeCartItem(authReq.user.id, productId);

  res.json({
    data: {
      cart,
    },
  });
});
