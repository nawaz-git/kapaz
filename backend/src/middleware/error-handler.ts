import type { ErrorRequestHandler, RequestHandler } from "express";
import mongoose from "mongoose";
import { ZodError } from "zod";

import { ApiError } from "../lib/api-error.js";

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new ApiError(404, "NOT_FOUND", `Route ${req.method} ${req.path} was not found.`));
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof SyntaxError && "body" in error) {
    res.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Malformed JSON body.",
      },
    });
    return;
  }

  if (error instanceof ApiError) {
    res.status(error.statusCode).json({
      error: {
        code: error.code,
        message: error.message,
      },
    });
    return;
  }

  if (error instanceof ZodError) {
    res.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Request validation failed.",
      },
    });
    return;
  }

  if (error instanceof mongoose.Error.CastError) {
    res.status(404).json({
      error: {
        code: "NOT_FOUND",
        message: "Resource was not found.",
      },
    });
    return;
  }

  console.error(error);

  res.status(500).json({
    error: {
      code: "SERVER_ERROR",
      message: "Unexpected server error.",
    },
  });
};
