import { Router } from "express";

import { requireAuth } from "../../middleware/require-auth.js";
import { validate } from "../../middleware/validate.js";
import { create, destroy, index, mine, show } from "./controller.js";
import {
  createProductSchema,
  listProductsQuerySchema,
  productIdParamSchema,
} from "./schemas.js";

export const productsRouter = Router();

productsRouter.get("/", validate({ query: listProductsQuerySchema }), index);
productsRouter.get("/mine", requireAuth, mine);
productsRouter.get("/:id", validate({ params: productIdParamSchema }), show);
productsRouter.post("/", requireAuth, validate({ body: createProductSchema }), create);
productsRouter.delete(
  "/:id",
  requireAuth,
  validate({ params: productIdParamSchema }),
  destroy,
);
