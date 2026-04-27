import { Router } from "express";

import { requireAuth } from "../../middleware/require-auth.js";
import { validate } from "../../middleware/validate.js";
import { destroyItem, show, upsertItem } from "./controller.js";
import { cartItemSchema, cartProductParamSchema } from "./schemas.js";

export const cartRouter = Router();

cartRouter.use(requireAuth);
cartRouter.get("/", show);
cartRouter.post("/items", validate({ body: cartItemSchema }), upsertItem);
cartRouter.delete(
  "/items/:productId",
  validate({ params: cartProductParamSchema }),
  destroyItem,
);
