import type { RequestHandler } from "express";
import type { ZodTypeAny } from "zod";

import { ApiError } from "../lib/api-error.js";

type RequestSchema = Partial<{
  body: ZodTypeAny;
  params: ZodTypeAny;
  query: ZodTypeAny;
}>;

export function validate(schema: RequestSchema): RequestHandler {
  return (req, _res, next) => {
    for (const key of Object.keys(schema) as Array<keyof RequestSchema>) {
      const validator = schema[key];
      if (!validator) {
        continue;
      }

      const result = validator.safeParse(req[key]);
      if (!result.success) {
        next(new ApiError(400, "VALIDATION_ERROR", "Request validation failed."));
        return;
      }

      Object.defineProperty(req, key, {
        value: result.data,
        configurable: true,
        enumerable: true,
        writable: true,
      });
    }

    next();
  };
}
