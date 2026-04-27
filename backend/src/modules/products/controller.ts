import { asyncHandler } from "../../lib/async-handler.js";
import type { AuthenticatedRequest } from "../../middleware/require-auth.js";
import type { ListProductsQuery, ProductIdParams } from "./schemas.js";
import {
  createProduct,
  deleteProductByOwner,
  getProductById,
  listProducts,
  listProductsByOwner,
} from "./service.js";

export const index = asyncHandler(async (req, res) => {
  const result = await listProducts(req.query as unknown as ListProductsQuery);

  res.json({
    data: result,
  });
});

export const show = asyncHandler(async (req, res) => {
  const { id } = req.params as ProductIdParams;
  const product = await getProductById(id);

  res.json({
    data: {
      product,
    },
  });
});

export const create = asyncHandler(async (req, res) => {
  const authReq = req as AuthenticatedRequest;
  const product = await createProduct(req.body, authReq.user.id);

  res.status(201).json({
    data: {
      product,
    },
  });
});

export const mine = asyncHandler(async (req, res) => {
  const authReq = req as AuthenticatedRequest;
  const products = await listProductsByOwner(authReq.user.id);

  res.json({
    data: {
      products,
    },
  });
});

export const destroy = asyncHandler(async (req, res) => {
  const authReq = req as AuthenticatedRequest;
  const { id } = req.params as ProductIdParams;

  await deleteProductByOwner(id, authReq.user.id);

  res.json({
    data: {},
  });
});
