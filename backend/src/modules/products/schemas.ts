import { z } from "zod";

const trimmedRequiredString = z.string().trim().min(1).max(120);

export const createProductSchema = z.object({
  name: trimmedRequiredString,
  type: trimmedRequiredString,
  gender: trimmedRequiredString,
  colour: trimmedRequiredString,
  price: z.coerce.number().positive(),
  quantity: z.coerce.number().int().min(0),
  imageUrl: z.string().trim().url().max(2048),
  description: z.string().trim().min(1).max(2000),
});

export const listProductsQuerySchema = z
  .object({
    search: z.string().trim().min(1).max(200).optional(),
    gender: z.string().trim().min(1).max(80).optional(),
    colour: z.string().trim().min(1).max(80).optional(),
    type: z.string().trim().min(1).max(80).optional(),
    minPrice: z.coerce.number().nonnegative().optional(),
    maxPrice: z.coerce.number().nonnegative().optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
  })
  .refine(
    (query) =>
      query.minPrice === undefined ||
      query.maxPrice === undefined ||
      query.minPrice <= query.maxPrice,
    {
      message: "minPrice must be less than or equal to maxPrice.",
      path: ["minPrice"],
    },
  );

export const productIdParamSchema = z.object({
  id: z.string().trim().min(1),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;
export type ProductIdParams = z.infer<typeof productIdParamSchema>;
