import mongoose from "mongoose";
import { z } from "zod";

const objectIdSchema = z
  .string()
  .trim()
  .refine((value) => mongoose.Types.ObjectId.isValid(value), {
    message: "Invalid product id.",
  });

export const cartItemSchema = z.object({
  productId: objectIdSchema,
  quantity: z.coerce.number().int().min(1),
});

export const cartProductParamSchema = z.object({
  productId: objectIdSchema,
});

export type CartItemInput = z.infer<typeof cartItemSchema>;
export type CartProductParams = z.infer<typeof cartProductParamSchema>;
