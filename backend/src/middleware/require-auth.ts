import type { Request, RequestHandler } from "express";

import { ApiError } from "../lib/api-error.js";
import { verifyAccessToken } from "../lib/jwt.js";

export type AuthenticatedRequest = Request & {
  user: {
    id: string;
  };
};

function readBearerToken(header: string | undefined) {
  if (!header?.startsWith("Bearer ")) {
    return null;
  }

  const token = header.slice("Bearer ".length).trim();
  return token.length > 0 ? token : null;
}

export const requireAuth: RequestHandler = (req, _res, next) => {
  const token = readBearerToken(req.header("authorization"));

  if (!token) {
    next(new ApiError(401, "UNAUTHORIZED", "Authentication required."));
    return;
  }

  try {
    const payload = verifyAccessToken(token);
    (req as AuthenticatedRequest).user = {
      id: payload.sub,
    };
    next();
  } catch (error) {
    next(error);
  }
};
